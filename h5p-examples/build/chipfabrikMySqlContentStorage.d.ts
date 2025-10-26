/// <reference types="node" />
/// <reference types="node" />
import { IContentStorage, IContentMetadata, IUser, ContentId, IFileStats, ContentParameters, ILibraryName, Permission } from '@lumieducation/h5p-server';
import { Stream } from 'stream';
import { ReadStream } from 'fs';
export default class ChipfabrikMySqlContentStorage implements IContentStorage {
    private _options;
    private _connection;
    constructor(_options: {
        contentPath: string;
        mysqlHost: string;
        mysqlUser: string;
        mysqlPassword: string;
        mysqlDatabase: string;
    });
    private init;
    isUserAllowedToEdit(contentId: string, useralias: string): Promise<boolean>;
    addContent(metadata: IContentMetadata, content: any, user: IUser, contentId?: ContentId): Promise<ContentId>;
    addFile(contentId: ContentId, filename: string, readStream: Stream, user: IUser): Promise<void>;
    contentExists(contentId: ContentId): Promise<boolean>;
    deleteContent(contentId: ContentId, user?: IUser): Promise<void>;
    deleteFile(contentId: ContentId, filename: string, user?: IUser): Promise<void>;
    fileExists(contentId: ContentId, filename: string): Promise<boolean>;
    getFileStats(contentId: ContentId, file: string, user: IUser): Promise<IFileStats>;
    getFileStream(contentId: ContentId, file: string, user: IUser, rangeStart?: number, rangeEnd?: number): Promise<ReadStream>;
    getMetadata(contentId: ContentId, user?: IUser): Promise<IContentMetadata>;
    getParameters(contentId: ContentId, user?: IUser): Promise<ContentParameters>;
    getUsage(library: ILibraryName): Promise<{
        asDependency: number;
        asMainLibrary: number;
    }>;
    getUserPermissions(contentId: ContentId, user: IUser): Promise<Permission[]>;
    listContent(user?: IUser): Promise<ContentId[]>;
    listFiles(contentId: ContentId, user: IUser): Promise<string[]>;
    sanitizeFilename?(filename: string): string;
    private hasDependencyOnCopied;
    private equalCopied;
    private checkFilenameCopied;
    private sanitizeFilenameCopied;
    private generalizedSanitizeFilenameCopied;
}
