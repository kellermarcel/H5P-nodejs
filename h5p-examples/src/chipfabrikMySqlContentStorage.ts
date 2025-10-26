import { 
    IContentStorage,
    IContentMetadata,
    IUser,
    ContentId,
    IFileStats,
    ContentParameters,
    ILibraryName,
    Permission,
    H5pError } from '@lumieducation/h5p-server';
import { Stream } from 'stream';
import { ReadStream } from 'fs';
import fsExtra from 'fs-extra';
import path from 'path';
import promisepipe from 'promisepipe';
import { getAllFiles } from 'get-all-files';
import upath from 'upath';
import  * as mysql from 'mysql';

export default class ChipfabrikMySqlContentStorage implements IContentStorage {
    private _connection: mysql.Connection;

    constructor(
        private _options: {
            contentPath: string;
            mysqlHost: string;
            mysqlUser: string;
            mysqlPassword: string;
            mysqlDatabase: string;
        }
    ) {
        this._connection = mysql.createConnection({
            host: _options.mysqlHost,
            user: _options.mysqlUser,
            password: _options.mysqlPassword,
            database: _options.mysqlDatabase
        });
        this.init();
    }

    private init(): void {
        const createContentTableQuery = 
            'CREATE TABLE IF NOT EXISTS content(' +
                'id INT UNSIGNED NOT NULL AUTO_INCREMENT, ' +
                'content JSON NOT NULL, ' +
                'metadata JSON NOT NULL, ' +
                'urlalias CHAR(10) NOT NULL,' +
                'useralias CHAR(10) NOT NULL,' +
                'PRIMARY KEY (id),' +
                'CHECK (JSON_VALID(content)), ' +
                'CHECK (JSON_VALID(metadata))' +
            ')';
        this._connection.query(createContentTableQuery, function (error, results, fields) {
            if (error) {
                throw error;
            }
        });

        const createUsersTableQuery = 
            'CREATE TABLE IF NOT EXISTS users(' +
                'id INT UNSIGNED NOT NULL AUTO_INCREMENT, ' +
                'first_name VARCHAR(255) NOT NULL, ' +
                'last_name VARCHAR(255) NOT NULL, ' +
                'useralias CHAR(10) NOT NULL,' +
                'PRIMARY KEY (id)' +
            ')';
        this._connection.query(createUsersTableQuery, function (error, results, fields) {
            if (error) {
                throw error;
            }
        });
    }

    public async isUserAllowedToEdit(contentId: string, useralias: string): Promise<boolean> {
        return new Promise((resolve, reject) => {
            this._connection.query('SELECT count(*) as count FROM content WHERE urlalias = ? AND useralias = ?', [contentId, useralias], function (error, results, fields){
                if (error) {
                    reject(error);
                    return;
                }

                if (results[0].count === 0) {
                    resolve(false);
                }

                resolve(true);
            });
        });
    }

    public async addContent(
        metadata: IContentMetadata,
        content: any,
        user: IUser,
        contentId?: ContentId
    ): Promise<ContentId> {
        return new Promise((resolve, reject) => {
            const metadataJson = JSON.stringify(metadata);
            const contentJson = JSON.stringify(content);

            const updateExisting = contentId !== undefined && contentId !== null;
            if (updateExisting) {
                this._connection.query('UPDATE content SET metadata = ?, content = ? WHERE urlalias = ?', [metadataJson, contentJson, contentId], function (error, results, fields){
                    if (error) {
                        reject(error);
                    }

                    resolve(contentId);
                });
            } else {
                this._connection.query('INSERT INTO content(metadata, content, urlalias, useralias) VALUES (?, ?, substring(MD5(RAND()),1,10), ?)', [metadataJson, contentJson, 'abcde12345'], function (error, results, fields){
                    if (error) {
                        reject(error);
                    }

                    this._connection.query('SELECT urlalias FROM content WHERE id = ?', [results.insertId], function (error, results, fields){
                        if (error) {
                            reject(error);
                        }

                        resolve(results[0].urlalias);
                    });
                });
            }
        });
    }

    public async addFile(
        contentId: ContentId,
        filename: string,
        readStream: Stream,
        user: IUser
    ): Promise<void> {
        this.checkFilenameCopied(filename);

        const fullPath = path.join(this._options.contentPath, contentId, filename);
        await fsExtra.ensureDir(path.dirname(fullPath));

        const writeStream = fsExtra.createWriteStream(fullPath);
        await promisepipe(readStream, writeStream);
    }

    public async contentExists(contentId: ContentId): Promise<boolean> {
        return new Promise((resolve, reject) => {
            this._connection.query('SELECT count(*) as count FROM content WHERE urlalias = ?', [contentId], function (error, results, fields){
                if (error) {
                    reject(error);
                }

                if (results[0].count === 0) {
                    resolve(false);
                    return;
                }

                resolve(true);
            });
        });
    }

    public async deleteContent(contentId: ContentId, user?: IUser): Promise<void> {
        const contentPath = path.join(this._options.contentPath, contentId);

        if (await fsExtra.pathExists(contentPath)) {
            await fsExtra.remove(contentPath);
        }

        this._connection.query('DELETE FROM content WHERE urlalias = ?', [contentId], function (error, results, fields){
            if (error) {
                throw error;
            }
        });
    }

    public async deleteFile(
        contentId: ContentId,
        filename: string,
        user?: IUser
    ): Promise<void> {
        this.checkFilenameCopied(filename);

        const absolutePath = path.join(
            this._options.contentPath,
            contentId,
            filename
        );

        if (!(await fsExtra.pathExists(absolutePath))) {
            throw new H5pError(
                'storage-file-implementations:delete-content-file-not-found',
                { filename },
                404
            );
        }

        await fsExtra.remove(absolutePath);
    }

    public async fileExists(contentId: ContentId, filename: string): Promise<boolean> {
        return new Promise((resolve, reject) => {
            this.checkFilenameCopied(filename);

            if (contentId !== undefined) {
                const pathExists = fsExtra.pathExists(
                    path.join(this._options.contentPath, contentId, filename)
                );
                resolve(pathExists);
            }

            resolve(false);
        });
    }

    public async getFileStats(
        contentId: ContentId,
        file: string,
        user: IUser
    ): Promise<IFileStats> {
        if (!(await this.fileExists(contentId, file))) {
            throw new H5pError(
                'content-file-missing',
                { file, contentId: contentId },
                404
            );
        }

        return fsExtra.stat(
            path.join(this._options.contentPath, contentId, file)
        );
    }

    public async getFileStream(
        contentId: ContentId,
        file: string,
        user: IUser,
        rangeStart?: number,
        rangeEnd?: number
    ): Promise<ReadStream> {
        if (!(await this.fileExists(contentId, file))) {
            throw new H5pError(
                'content-file-missing',
                { file, contentId: contentId },
                404
            );
        }

        return fsExtra.createReadStream(
            path.join(this._options.contentPath, contentId, file),
            {
                start: rangeStart,
                end: rangeEnd
            }
        );
    }

    public async getMetadata(
        contentId: ContentId,
        user?: IUser
    ): Promise<IContentMetadata> {
        return new Promise((resolve, reject) => {
            this._connection.query('SELECT metadata FROM content WHERE urlalias = ?', [contentId], function (error, results, fields){
                if (error) {
                    reject(error);
                }

                if (results.length === 0) {
                    resolve(null);
                    return;
                }

                const metadata = JSON.parse(results[0].metadata);
                resolve(metadata);
            });
        });
    }

    public async getParameters(
        contentId: ContentId,
        user?: IUser
    ): Promise<ContentParameters> {
        return new Promise((resolve, reject) => {
            this._connection.query('SELECT content FROM content WHERE urlalias = ?', [contentId], function (error, results, fields){
                if (error) {
                    reject(error);
                }

                if (results.length === 0) {
                    resolve(null);
                    return;
                }

                const content = JSON.parse(results[0].content);
                resolve(content);
            });
        });
    }

    public async getUsage(
        library: ILibraryName
    ): Promise<{ asDependency: number; asMainLibrary: number }> {
        let asDependency = 0;
        let asMainLibrary = 0;

        const contentIds = await this.listContent();

        for (const contentId of contentIds) {
            const contentMetadata = await this.getMetadata(contentId);
            const isMainLibrary = contentMetadata.mainLibrary === library.machineName;

            if (this.hasDependencyOnCopied(contentMetadata, library)) {
                if (isMainLibrary) {
                    asMainLibrary += 1;
                } else {
                    asDependency += 1;
                }
            }
        }

        return { asDependency, asMainLibrary };
    }

    public getUserPermissions(
        contentId: ContentId,
        user: IUser
    ): Promise<Permission[]> {
        return new Promise((resolve, reject) => {
            resolve([
                Permission.Delete,
                Permission.Download,
                Permission.Edit,
                Permission.Embed,
                Permission.View
            ]);
        });
    }

    public async listContent(user?: IUser): Promise<ContentId[]> {
        return new Promise((resolve, reject) => {
            this._connection.query('SELECT urlalias FROM content WHERE metadata IS NOT NULL', function (error, results, fields){
                if (error) {
                    reject(error);
                }

                const urlaliases = results.map((row : any) => {
                    return row.urlalias;
                })

                resolve(urlaliases);
            });
        });
    }

    public async listFiles(contentId: ContentId, user: IUser): Promise<string[]> {
        const contentDirectoryPath = path.join(
            this._options.contentPath,
            contentId
        );

        if (!(await fsExtra.pathExists(contentDirectoryPath))) {
            return [];
        }

        const contentDirectoryPathLength = contentDirectoryPath.length + 1;
        const absolutePaths = await getAllFiles(path.join(contentDirectoryPath)).toArray();
        return absolutePaths.map((p) => p.substr(contentDirectoryPathLength));
    }

    public sanitizeFilename?(filename: string): string {
        return this.sanitizeFilenameCopied(filename, 100);
    }

    // Documents/H5P-Nodejs-library/packages/h5p-server/src/helpers/DependencyChecker.ts
    private hasDependencyOnCopied(
        metadata: {
            dynamicDependencies?: ILibraryName[];
            editorDependencies?: ILibraryName[];
            preloadedDependencies?: ILibraryName[];
        },
        library: ILibraryName
    ): boolean {
        return (
            metadata.preloadedDependencies?.some((dep) =>
                this.equalCopied(dep, library)
            ) ||
            metadata.editorDependencies?.some((dep) =>
                this.equalCopied(dep, library)
            ) ||
            metadata.dynamicDependencies?.some((dep) =>
                this.equalCopied(dep, library)
            )
        );
    }

    // Documents/H5P-Nodejs-library/packages/h5p-server/src/LibraryName.ts
    private equalCopied(
        library1: ILibraryName,
        library2: ILibraryName
    ): boolean {
        return (
            library1.machineName === library2.machineName &&
            library1.majorVersion === library2.majorVersion &&
            library1.minorVersion === library2.minorVersion
        );
    }

    // Documents/H5P-Nodejs-library/packages/h5p-server/src/implementation/fs/filenameUtils.ts
    private checkFilenameCopied(filename: string): void {
        if (/\.\.\//.test(filename)) {
            throw new H5pError(
                'storage-file-implementations:illegal-relative-filename',
                { filename },
                400
            );
        }
        if (filename.startsWith('/')) {
            throw new H5pError(
                'storage-file-implementations:illegal-absolute-filename',
                { filename },
                400
            );
        }
    }

    // Documents/H5P-Nodejs-library/packages/h5p-server/src/implementation/fs/filenameUtils.ts
    private sanitizeFilenameCopied(
        filename: string,
        maxFileLength: number,
        invalidCharactersRegex?: RegExp
    ): string {
        return this.generalizedSanitizeFilenameCopied(
            filename,
            invalidCharactersRegex ?? /[^A-Za-z0-9\-._!()/]/g,
            maxFileLength
        );
    }

    // Documents/H5P-Nodejs-library/packages/h5p-server/src/implementation/utils.ts
    private generalizedSanitizeFilenameCopied(
        filename: string,
        invalidCharacterRegex: RegExp,
        maxLength: number
    ): string {
        // First remove all invalid characters.
        // We keep / and \ as the "filename" can be a relative path with
        // directories. We don't use the sanitize-filename package, as it
        // also removes directory separators.
        let cleanedFilename = filename.replace(invalidCharacterRegex, '');
    
        // Should the filename only contain the extension now (because all
        // characters of the basename were invalid), we add a generic filename.
        let extension = upath.extname(cleanedFilename);
        let basename = upath.basename(cleanedFilename, extension);
        const dirname = upath.dirname(cleanedFilename);
        if (extension === '') {
            extension = basename;
            basename = 'file';
            cleanedFilename = `${dirname}/${basename}${extension}`;
        }
    
        // Shorten the filename if it is too long.
        const numberOfCharactersToCut = cleanedFilename.length - maxLength;
        if (numberOfCharactersToCut < 0) {
            return cleanedFilename;
        }
    
        const finalBasenameLength = Math.max(
            1,
            basename.length - numberOfCharactersToCut
        );
        return `${dirname}/${basename.substr(0, finalBasenameLength)}${extension}`;
    }
}
