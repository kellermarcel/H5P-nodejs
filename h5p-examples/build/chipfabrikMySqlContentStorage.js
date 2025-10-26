"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (_) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
exports.__esModule = true;
var h5p_server_1 = require("@lumieducation/h5p-server");
var fs_extra_1 = __importDefault(require("fs-extra"));
var path_1 = __importDefault(require("path"));
var promisepipe_1 = __importDefault(require("promisepipe"));
var get_all_files_1 = require("get-all-files");
var upath_1 = __importDefault(require("upath"));
var mysql = __importStar(require("mysql"));
var ChipfabrikMySqlContentStorage = /** @class */ (function () {
    function ChipfabrikMySqlContentStorage(_options) {
        this._options = _options;
        this._connection = mysql.createConnection({
            host: _options.mysqlHost,
            user: _options.mysqlUser,
            password: _options.mysqlPassword,
            database: _options.mysqlDatabase
        });
        this.init();
    }
    ChipfabrikMySqlContentStorage.prototype.init = function () {
        var createContentTableQuery = 'CREATE TABLE IF NOT EXISTS content(' +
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
        var createUsersTableQuery = 'CREATE TABLE IF NOT EXISTS users(' +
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
    };
    ChipfabrikMySqlContentStorage.prototype.isUserAllowedToEdit = function (contentId, useralias) {
        return __awaiter(this, void 0, void 0, function () {
            var _this = this;
            return __generator(this, function (_a) {
                return [2 /*return*/, new Promise(function (resolve, reject) {
                        _this._connection.query('SELECT count(*) as count FROM content WHERE urlalias = ? AND useralias = ?', [contentId, useralias], function (error, results, fields) {
                            if (error) {
                                reject(error);
                                return;
                            }
                            if (results[0].count === 0) {
                                resolve(false);
                            }
                            resolve(true);
                        });
                    })];
            });
        });
    };
    ChipfabrikMySqlContentStorage.prototype.addContent = function (metadata, content, user, contentId) {
        return __awaiter(this, void 0, void 0, function () {
            var _this = this;
            return __generator(this, function (_a) {
                return [2 /*return*/, new Promise(function (resolve, reject) {
                        var metadataJson = JSON.stringify(metadata);
                        var contentJson = JSON.stringify(content);
                        var updateExisting = contentId !== undefined && contentId !== null;
                        if (updateExisting) {
                            _this._connection.query('UPDATE content SET metadata = ?, content = ? WHERE urlalias = ?', [metadataJson, contentJson, contentId], function (error, results, fields) {
                                if (error) {
                                    reject(error);
                                }
                                resolve(contentId);
                            });
                        }
                        else {
                            _this._connection.query('INSERT INTO content(metadata, content, urlalias, useralias) VALUES (?, ?, substring(MD5(RAND()),1,10), ?)', [metadataJson, contentJson, 'abcde12345'], function (error, results, fields) {
                                if (error) {
                                    reject(error);
                                }
                                this._connection.query('SELECT urlalias FROM content WHERE id = ?', [results.insertId], function (error, results, fields) {
                                    if (error) {
                                        reject(error);
                                    }
                                    resolve(results[0].urlalias);
                                });
                            });
                        }
                    })];
            });
        });
    };
    ChipfabrikMySqlContentStorage.prototype.addFile = function (contentId, filename, readStream, user) {
        return __awaiter(this, void 0, void 0, function () {
            var fullPath, writeStream;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        this.checkFilenameCopied(filename);
                        fullPath = path_1["default"].join(this._options.contentPath, contentId, filename);
                        return [4 /*yield*/, fs_extra_1["default"].ensureDir(path_1["default"].dirname(fullPath))];
                    case 1:
                        _a.sent();
                        writeStream = fs_extra_1["default"].createWriteStream(fullPath);
                        return [4 /*yield*/, (0, promisepipe_1["default"])(readStream, writeStream)];
                    case 2:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    ChipfabrikMySqlContentStorage.prototype.contentExists = function (contentId) {
        return __awaiter(this, void 0, void 0, function () {
            var _this = this;
            return __generator(this, function (_a) {
                return [2 /*return*/, new Promise(function (resolve, reject) {
                        _this._connection.query('SELECT count(*) as count FROM content WHERE urlalias = ?', [contentId], function (error, results, fields) {
                            if (error) {
                                reject(error);
                            }
                            if (results[0].count === 0) {
                                resolve(false);
                                return;
                            }
                            resolve(true);
                        });
                    })];
            });
        });
    };
    ChipfabrikMySqlContentStorage.prototype.deleteContent = function (contentId, user) {
        return __awaiter(this, void 0, void 0, function () {
            var contentPath;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        contentPath = path_1["default"].join(this._options.contentPath, contentId);
                        return [4 /*yield*/, fs_extra_1["default"].pathExists(contentPath)];
                    case 1:
                        if (!_a.sent()) return [3 /*break*/, 3];
                        return [4 /*yield*/, fs_extra_1["default"].remove(contentPath)];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3:
                        this._connection.query('DELETE FROM content WHERE urlalias = ?', [contentId], function (error, results, fields) {
                            if (error) {
                                throw error;
                            }
                        });
                        return [2 /*return*/];
                }
            });
        });
    };
    ChipfabrikMySqlContentStorage.prototype.deleteFile = function (contentId, filename, user) {
        return __awaiter(this, void 0, void 0, function () {
            var absolutePath;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        this.checkFilenameCopied(filename);
                        absolutePath = path_1["default"].join(this._options.contentPath, contentId, filename);
                        return [4 /*yield*/, fs_extra_1["default"].pathExists(absolutePath)];
                    case 1:
                        if (!(_a.sent())) {
                            throw new h5p_server_1.H5pError('storage-file-implementations:delete-content-file-not-found', { filename: filename }, 404);
                        }
                        return [4 /*yield*/, fs_extra_1["default"].remove(absolutePath)];
                    case 2:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    ChipfabrikMySqlContentStorage.prototype.fileExists = function (contentId, filename) {
        return __awaiter(this, void 0, void 0, function () {
            var _this = this;
            return __generator(this, function (_a) {
                return [2 /*return*/, new Promise(function (resolve, reject) {
                        _this.checkFilenameCopied(filename);
                        if (contentId !== undefined) {
                            var pathExists = fs_extra_1["default"].pathExists(path_1["default"].join(_this._options.contentPath, contentId, filename));
                            resolve(pathExists);
                        }
                        resolve(false);
                    })];
            });
        });
    };
    ChipfabrikMySqlContentStorage.prototype.getFileStats = function (contentId, file, user) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fileExists(contentId, file)];
                    case 1:
                        if (!(_a.sent())) {
                            throw new h5p_server_1.H5pError('content-file-missing', { file: file, contentId: contentId }, 404);
                        }
                        return [2 /*return*/, fs_extra_1["default"].stat(path_1["default"].join(this._options.contentPath, contentId, file))];
                }
            });
        });
    };
    ChipfabrikMySqlContentStorage.prototype.getFileStream = function (contentId, file, user, rangeStart, rangeEnd) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fileExists(contentId, file)];
                    case 1:
                        if (!(_a.sent())) {
                            throw new h5p_server_1.H5pError('content-file-missing', { file: file, contentId: contentId }, 404);
                        }
                        return [2 /*return*/, fs_extra_1["default"].createReadStream(path_1["default"].join(this._options.contentPath, contentId, file), {
                                start: rangeStart,
                                end: rangeEnd
                            })];
                }
            });
        });
    };
    ChipfabrikMySqlContentStorage.prototype.getMetadata = function (contentId, user) {
        return __awaiter(this, void 0, void 0, function () {
            var _this = this;
            return __generator(this, function (_a) {
                return [2 /*return*/, new Promise(function (resolve, reject) {
                        _this._connection.query('SELECT metadata FROM content WHERE urlalias = ?', [contentId], function (error, results, fields) {
                            if (error) {
                                reject(error);
                            }
                            if (results.length === 0) {
                                resolve(null);
                                return;
                            }
                            var metadata = JSON.parse(results[0].metadata);
                            resolve(metadata);
                        });
                    })];
            });
        });
    };
    ChipfabrikMySqlContentStorage.prototype.getParameters = function (contentId, user) {
        return __awaiter(this, void 0, void 0, function () {
            var _this = this;
            return __generator(this, function (_a) {
                return [2 /*return*/, new Promise(function (resolve, reject) {
                        _this._connection.query('SELECT content FROM content WHERE urlalias = ?', [contentId], function (error, results, fields) {
                            if (error) {
                                reject(error);
                            }
                            if (results.length === 0) {
                                resolve(null);
                                return;
                            }
                            var content = JSON.parse(results[0].content);
                            resolve(content);
                        });
                    })];
            });
        });
    };
    ChipfabrikMySqlContentStorage.prototype.getUsage = function (library) {
        return __awaiter(this, void 0, void 0, function () {
            var asDependency, asMainLibrary, contentIds, _i, contentIds_1, contentId, contentMetadata, isMainLibrary;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        asDependency = 0;
                        asMainLibrary = 0;
                        return [4 /*yield*/, this.listContent()];
                    case 1:
                        contentIds = _a.sent();
                        _i = 0, contentIds_1 = contentIds;
                        _a.label = 2;
                    case 2:
                        if (!(_i < contentIds_1.length)) return [3 /*break*/, 5];
                        contentId = contentIds_1[_i];
                        return [4 /*yield*/, this.getMetadata(contentId)];
                    case 3:
                        contentMetadata = _a.sent();
                        isMainLibrary = contentMetadata.mainLibrary === library.machineName;
                        if (this.hasDependencyOnCopied(contentMetadata, library)) {
                            if (isMainLibrary) {
                                asMainLibrary += 1;
                            }
                            else {
                                asDependency += 1;
                            }
                        }
                        _a.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5: return [2 /*return*/, { asDependency: asDependency, asMainLibrary: asMainLibrary }];
                }
            });
        });
    };
    ChipfabrikMySqlContentStorage.prototype.getUserPermissions = function (contentId, user) {
        return new Promise(function (resolve, reject) {
            resolve([
                h5p_server_1.Permission.Delete,
                h5p_server_1.Permission.Download,
                h5p_server_1.Permission.Edit,
                h5p_server_1.Permission.Embed,
                h5p_server_1.Permission.View
            ]);
        });
    };
    ChipfabrikMySqlContentStorage.prototype.listContent = function (user) {
        return __awaiter(this, void 0, void 0, function () {
            var _this = this;
            return __generator(this, function (_a) {
                return [2 /*return*/, new Promise(function (resolve, reject) {
                        _this._connection.query('SELECT urlalias FROM content WHERE metadata IS NOT NULL', function (error, results, fields) {
                            if (error) {
                                reject(error);
                            }
                            var urlaliases = results.map(function (row) {
                                return row.urlalias;
                            });
                            resolve(urlaliases);
                        });
                    })];
            });
        });
    };
    ChipfabrikMySqlContentStorage.prototype.listFiles = function (contentId, user) {
        return __awaiter(this, void 0, void 0, function () {
            var contentDirectoryPath, contentDirectoryPathLength, absolutePaths;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        contentDirectoryPath = path_1["default"].join(this._options.contentPath, contentId);
                        return [4 /*yield*/, fs_extra_1["default"].pathExists(contentDirectoryPath)];
                    case 1:
                        if (!(_a.sent())) {
                            return [2 /*return*/, []];
                        }
                        contentDirectoryPathLength = contentDirectoryPath.length + 1;
                        return [4 /*yield*/, (0, get_all_files_1.getAllFiles)(path_1["default"].join(contentDirectoryPath)).toArray()];
                    case 2:
                        absolutePaths = _a.sent();
                        return [2 /*return*/, absolutePaths.map(function (p) { return p.substr(contentDirectoryPathLength); })];
                }
            });
        });
    };
    ChipfabrikMySqlContentStorage.prototype.sanitizeFilename = function (filename) {
        return this.sanitizeFilenameCopied(filename, 100);
    };
    // Documents/H5P-Nodejs-library/packages/h5p-server/src/helpers/DependencyChecker.ts
    ChipfabrikMySqlContentStorage.prototype.hasDependencyOnCopied = function (metadata, library) {
        var _this = this;
        var _a, _b, _c;
        return (((_a = metadata.preloadedDependencies) === null || _a === void 0 ? void 0 : _a.some(function (dep) {
            return _this.equalCopied(dep, library);
        })) ||
            ((_b = metadata.editorDependencies) === null || _b === void 0 ? void 0 : _b.some(function (dep) {
                return _this.equalCopied(dep, library);
            })) ||
            ((_c = metadata.dynamicDependencies) === null || _c === void 0 ? void 0 : _c.some(function (dep) {
                return _this.equalCopied(dep, library);
            })));
    };
    // Documents/H5P-Nodejs-library/packages/h5p-server/src/LibraryName.ts
    ChipfabrikMySqlContentStorage.prototype.equalCopied = function (library1, library2) {
        return (library1.machineName === library2.machineName &&
            library1.majorVersion === library2.majorVersion &&
            library1.minorVersion === library2.minorVersion);
    };
    // Documents/H5P-Nodejs-library/packages/h5p-server/src/implementation/fs/filenameUtils.ts
    ChipfabrikMySqlContentStorage.prototype.checkFilenameCopied = function (filename) {
        if (/\.\.\//.test(filename)) {
            throw new h5p_server_1.H5pError('storage-file-implementations:illegal-relative-filename', { filename: filename }, 400);
        }
        if (filename.startsWith('/')) {
            throw new h5p_server_1.H5pError('storage-file-implementations:illegal-absolute-filename', { filename: filename }, 400);
        }
    };
    // Documents/H5P-Nodejs-library/packages/h5p-server/src/implementation/fs/filenameUtils.ts
    ChipfabrikMySqlContentStorage.prototype.sanitizeFilenameCopied = function (filename, maxFileLength, invalidCharactersRegex) {
        return this.generalizedSanitizeFilenameCopied(filename, invalidCharactersRegex !== null && invalidCharactersRegex !== void 0 ? invalidCharactersRegex : /[^A-Za-z0-9\-._!()/]/g, maxFileLength);
    };
    // Documents/H5P-Nodejs-library/packages/h5p-server/src/implementation/utils.ts
    ChipfabrikMySqlContentStorage.prototype.generalizedSanitizeFilenameCopied = function (filename, invalidCharacterRegex, maxLength) {
        // First remove all invalid characters.
        // We keep / and \ as the "filename" can be a relative path with
        // directories. We don't use the sanitize-filename package, as it
        // also removes directory separators.
        var cleanedFilename = filename.replace(invalidCharacterRegex, '');
        // Should the filename only contain the extension now (because all
        // characters of the basename were invalid), we add a generic filename.
        var extension = upath_1["default"].extname(cleanedFilename);
        var basename = upath_1["default"].basename(cleanedFilename, extension);
        var dirname = upath_1["default"].dirname(cleanedFilename);
        if (extension === '') {
            extension = basename;
            basename = 'file';
            cleanedFilename = "".concat(dirname, "/").concat(basename).concat(extension);
        }
        // Shorten the filename if it is too long.
        var numberOfCharactersToCut = cleanedFilename.length - maxLength;
        if (numberOfCharactersToCut < 0) {
            return cleanedFilename;
        }
        var finalBasenameLength = Math.max(1, basename.length - numberOfCharactersToCut);
        return "".concat(dirname, "/").concat(basename.substr(0, finalBasenameLength)).concat(extension);
    };
    return ChipfabrikMySqlContentStorage;
}());
exports["default"] = ChipfabrikMySqlContentStorage;
//# sourceMappingURL=chipfabrikMySqlContentStorage.js.map