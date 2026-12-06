import { Elysia } from "elysia";
declare const routes: Elysia<"", {
    decorator: {};
    store: {};
    derive: {};
    resolve: {};
}, {
    typebox: {};
    error: {};
}, {
    schema: {};
    standaloneSchema: {};
    macro: {};
    macroFn: {};
    parser: {};
    response: {};
} & {
    schema: {};
    standaloneSchema: {};
    macro: Partial<{
        readonly auth: boolean;
        readonly admin: boolean;
        readonly marketer: boolean;
    }>;
    macroFn: {
        readonly auth: {
            readonly resolve: ({ request }: {
                body: unknown;
                query: Record<string, string>;
                params: {};
                headers: Record<string, string | undefined>;
                cookie: Record<string, import("elysia").Cookie<unknown>>;
                server: import("elysia/universal/server").Server | null;
                redirect: import("elysia").redirect;
                set: {
                    headers: import("elysia").HTTPHeaders;
                    status?: number | keyof import("elysia").StatusMap;
                    redirect?: string;
                    cookie?: Record<string, import("elysia/cookies").ElysiaCookie>;
                };
                path: string;
                route: string;
                request: Request;
                store: {};
                status: <const Code extends number | keyof import("elysia").StatusMap, const T = Code extends 300 | 100 | 101 | 102 | 103 | 200 | 201 | 202 | 203 | 204 | 205 | 206 | 207 | 208 | 301 | 302 | 303 | 304 | 307 | 308 | 400 | 401 | 402 | 403 | 404 | 405 | 406 | 407 | 408 | 409 | 410 | 411 | 412 | 413 | 414 | 415 | 416 | 417 | 418 | 421 | 422 | 423 | 424 | 425 | 426 | 428 | 429 | 431 | 451 | 500 | 501 | 502 | 503 | 504 | 505 | 506 | 507 | 508 | 510 | 511 | 420 ? {
                    readonly 100: "Continue";
                    readonly 101: "Switching Protocols";
                    readonly 102: "Processing";
                    readonly 103: "Early Hints";
                    readonly 200: "OK";
                    readonly 201: "Created";
                    readonly 202: "Accepted";
                    readonly 203: "Non-Authoritative Information";
                    readonly 204: "No Content";
                    readonly 205: "Reset Content";
                    readonly 206: "Partial Content";
                    readonly 207: "Multi-Status";
                    readonly 208: "Already Reported";
                    readonly 300: "Multiple Choices";
                    readonly 301: "Moved Permanently";
                    readonly 302: "Found";
                    readonly 303: "See Other";
                    readonly 304: "Not Modified";
                    readonly 307: "Temporary Redirect";
                    readonly 308: "Permanent Redirect";
                    readonly 400: "Bad Request";
                    readonly 401: "Unauthorized";
                    readonly 402: "Payment Required";
                    readonly 403: "Forbidden";
                    readonly 404: "Not Found";
                    readonly 405: "Method Not Allowed";
                    readonly 406: "Not Acceptable";
                    readonly 407: "Proxy Authentication Required";
                    readonly 408: "Request Timeout";
                    readonly 409: "Conflict";
                    readonly 410: "Gone";
                    readonly 411: "Length Required";
                    readonly 412: "Precondition Failed";
                    readonly 413: "Payload Too Large";
                    readonly 414: "URI Too Long";
                    readonly 415: "Unsupported Media Type";
                    readonly 416: "Range Not Satisfiable";
                    readonly 417: "Expectation Failed";
                    readonly 418: "I'm a teapot";
                    readonly 420: "Enhance Your Calm";
                    readonly 421: "Misdirected Request";
                    readonly 422: "Unprocessable Content";
                    readonly 423: "Locked";
                    readonly 424: "Failed Dependency";
                    readonly 425: "Too Early";
                    readonly 426: "Upgrade Required";
                    readonly 428: "Precondition Required";
                    readonly 429: "Too Many Requests";
                    readonly 431: "Request Header Fields Too Large";
                    readonly 451: "Unavailable For Legal Reasons";
                    readonly 500: "Internal Server Error";
                    readonly 501: "Not Implemented";
                    readonly 502: "Bad Gateway";
                    readonly 503: "Service Unavailable";
                    readonly 504: "Gateway Timeout";
                    readonly 505: "HTTP Version Not Supported";
                    readonly 506: "Variant Also Negotiates";
                    readonly 507: "Insufficient Storage";
                    readonly 508: "Loop Detected";
                    readonly 510: "Not Extended";
                    readonly 511: "Network Authentication Required";
                }[Code] : Code>(code: Code, response?: T) => import("elysia").ElysiaCustomStatusResponse<Code, T, Code extends "Continue" | "Switching Protocols" | "Processing" | "Early Hints" | "OK" | "Created" | "Accepted" | "Non-Authoritative Information" | "No Content" | "Reset Content" | "Partial Content" | "Multi-Status" | "Already Reported" | "Multiple Choices" | "Moved Permanently" | "Found" | "See Other" | "Not Modified" | "Temporary Redirect" | "Permanent Redirect" | "Bad Request" | "Unauthorized" | "Payment Required" | "Forbidden" | "Not Found" | "Method Not Allowed" | "Not Acceptable" | "Proxy Authentication Required" | "Request Timeout" | "Conflict" | "Gone" | "Length Required" | "Precondition Failed" | "Payload Too Large" | "URI Too Long" | "Unsupported Media Type" | "Range Not Satisfiable" | "Expectation Failed" | "I'm a teapot" | "Enhance Your Calm" | "Misdirected Request" | "Unprocessable Content" | "Locked" | "Failed Dependency" | "Too Early" | "Upgrade Required" | "Precondition Required" | "Too Many Requests" | "Request Header Fields Too Large" | "Unavailable For Legal Reasons" | "Internal Server Error" | "Not Implemented" | "Bad Gateway" | "Service Unavailable" | "Gateway Timeout" | "HTTP Version Not Supported" | "Variant Also Negotiates" | "Insufficient Storage" | "Loop Detected" | "Not Extended" | "Network Authentication Required" ? {
                    readonly Continue: 100;
                    readonly "Switching Protocols": 101;
                    readonly Processing: 102;
                    readonly "Early Hints": 103;
                    readonly OK: 200;
                    readonly Created: 201;
                    readonly Accepted: 202;
                    readonly "Non-Authoritative Information": 203;
                    readonly "No Content": 204;
                    readonly "Reset Content": 205;
                    readonly "Partial Content": 206;
                    readonly "Multi-Status": 207;
                    readonly "Already Reported": 208;
                    readonly "Multiple Choices": 300;
                    readonly "Moved Permanently": 301;
                    readonly Found: 302;
                    readonly "See Other": 303;
                    readonly "Not Modified": 304;
                    readonly "Temporary Redirect": 307;
                    readonly "Permanent Redirect": 308;
                    readonly "Bad Request": 400;
                    readonly Unauthorized: 401;
                    readonly "Payment Required": 402;
                    readonly Forbidden: 403;
                    readonly "Not Found": 404;
                    readonly "Method Not Allowed": 405;
                    readonly "Not Acceptable": 406;
                    readonly "Proxy Authentication Required": 407;
                    readonly "Request Timeout": 408;
                    readonly Conflict: 409;
                    readonly Gone: 410;
                    readonly "Length Required": 411;
                    readonly "Precondition Failed": 412;
                    readonly "Payload Too Large": 413;
                    readonly "URI Too Long": 414;
                    readonly "Unsupported Media Type": 415;
                    readonly "Range Not Satisfiable": 416;
                    readonly "Expectation Failed": 417;
                    readonly "I'm a teapot": 418;
                    readonly "Enhance Your Calm": 420;
                    readonly "Misdirected Request": 421;
                    readonly "Unprocessable Content": 422;
                    readonly Locked: 423;
                    readonly "Failed Dependency": 424;
                    readonly "Too Early": 425;
                    readonly "Upgrade Required": 426;
                    readonly "Precondition Required": 428;
                    readonly "Too Many Requests": 429;
                    readonly "Request Header Fields Too Large": 431;
                    readonly "Unavailable For Legal Reasons": 451;
                    readonly "Internal Server Error": 500;
                    readonly "Not Implemented": 501;
                    readonly "Bad Gateway": 502;
                    readonly "Service Unavailable": 503;
                    readonly "Gateway Timeout": 504;
                    readonly "HTTP Version Not Supported": 505;
                    readonly "Variant Also Negotiates": 506;
                    readonly "Insufficient Storage": 507;
                    readonly "Loop Detected": 508;
                    readonly "Not Extended": 510;
                    readonly "Network Authentication Required": 511;
                }[Code] : Code>;
            }) => Promise<{
                session: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    userId: string;
                    expiresAt: Date;
                    token: string;
                    ipAddress?: string | null | undefined | undefined;
                    userAgent?: string | null | undefined | undefined;
                };
                user: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined | undefined;
                    locale?: string | null | undefined;
                    role?: string | null | undefined;
                    accessUntil?: Date | null | undefined;
                };
            }>;
        };
        readonly admin: {
            readonly resolve: ({ request }: {
                body: unknown;
                query: Record<string, string>;
                params: {};
                headers: Record<string, string | undefined>;
                cookie: Record<string, import("elysia").Cookie<unknown>>;
                server: import("elysia/universal/server").Server | null;
                redirect: import("elysia").redirect;
                set: {
                    headers: import("elysia").HTTPHeaders;
                    status?: number | keyof import("elysia").StatusMap;
                    redirect?: string;
                    cookie?: Record<string, import("elysia/cookies").ElysiaCookie>;
                };
                path: string;
                route: string;
                request: Request;
                store: {};
                status: <const Code extends number | keyof import("elysia").StatusMap, const T = Code extends 300 | 100 | 101 | 102 | 103 | 200 | 201 | 202 | 203 | 204 | 205 | 206 | 207 | 208 | 301 | 302 | 303 | 304 | 307 | 308 | 400 | 401 | 402 | 403 | 404 | 405 | 406 | 407 | 408 | 409 | 410 | 411 | 412 | 413 | 414 | 415 | 416 | 417 | 418 | 421 | 422 | 423 | 424 | 425 | 426 | 428 | 429 | 431 | 451 | 500 | 501 | 502 | 503 | 504 | 505 | 506 | 507 | 508 | 510 | 511 | 420 ? {
                    readonly 100: "Continue";
                    readonly 101: "Switching Protocols";
                    readonly 102: "Processing";
                    readonly 103: "Early Hints";
                    readonly 200: "OK";
                    readonly 201: "Created";
                    readonly 202: "Accepted";
                    readonly 203: "Non-Authoritative Information";
                    readonly 204: "No Content";
                    readonly 205: "Reset Content";
                    readonly 206: "Partial Content";
                    readonly 207: "Multi-Status";
                    readonly 208: "Already Reported";
                    readonly 300: "Multiple Choices";
                    readonly 301: "Moved Permanently";
                    readonly 302: "Found";
                    readonly 303: "See Other";
                    readonly 304: "Not Modified";
                    readonly 307: "Temporary Redirect";
                    readonly 308: "Permanent Redirect";
                    readonly 400: "Bad Request";
                    readonly 401: "Unauthorized";
                    readonly 402: "Payment Required";
                    readonly 403: "Forbidden";
                    readonly 404: "Not Found";
                    readonly 405: "Method Not Allowed";
                    readonly 406: "Not Acceptable";
                    readonly 407: "Proxy Authentication Required";
                    readonly 408: "Request Timeout";
                    readonly 409: "Conflict";
                    readonly 410: "Gone";
                    readonly 411: "Length Required";
                    readonly 412: "Precondition Failed";
                    readonly 413: "Payload Too Large";
                    readonly 414: "URI Too Long";
                    readonly 415: "Unsupported Media Type";
                    readonly 416: "Range Not Satisfiable";
                    readonly 417: "Expectation Failed";
                    readonly 418: "I'm a teapot";
                    readonly 420: "Enhance Your Calm";
                    readonly 421: "Misdirected Request";
                    readonly 422: "Unprocessable Content";
                    readonly 423: "Locked";
                    readonly 424: "Failed Dependency";
                    readonly 425: "Too Early";
                    readonly 426: "Upgrade Required";
                    readonly 428: "Precondition Required";
                    readonly 429: "Too Many Requests";
                    readonly 431: "Request Header Fields Too Large";
                    readonly 451: "Unavailable For Legal Reasons";
                    readonly 500: "Internal Server Error";
                    readonly 501: "Not Implemented";
                    readonly 502: "Bad Gateway";
                    readonly 503: "Service Unavailable";
                    readonly 504: "Gateway Timeout";
                    readonly 505: "HTTP Version Not Supported";
                    readonly 506: "Variant Also Negotiates";
                    readonly 507: "Insufficient Storage";
                    readonly 508: "Loop Detected";
                    readonly 510: "Not Extended";
                    readonly 511: "Network Authentication Required";
                }[Code] : Code>(code: Code, response?: T) => import("elysia").ElysiaCustomStatusResponse<Code, T, Code extends "Continue" | "Switching Protocols" | "Processing" | "Early Hints" | "OK" | "Created" | "Accepted" | "Non-Authoritative Information" | "No Content" | "Reset Content" | "Partial Content" | "Multi-Status" | "Already Reported" | "Multiple Choices" | "Moved Permanently" | "Found" | "See Other" | "Not Modified" | "Temporary Redirect" | "Permanent Redirect" | "Bad Request" | "Unauthorized" | "Payment Required" | "Forbidden" | "Not Found" | "Method Not Allowed" | "Not Acceptable" | "Proxy Authentication Required" | "Request Timeout" | "Conflict" | "Gone" | "Length Required" | "Precondition Failed" | "Payload Too Large" | "URI Too Long" | "Unsupported Media Type" | "Range Not Satisfiable" | "Expectation Failed" | "I'm a teapot" | "Enhance Your Calm" | "Misdirected Request" | "Unprocessable Content" | "Locked" | "Failed Dependency" | "Too Early" | "Upgrade Required" | "Precondition Required" | "Too Many Requests" | "Request Header Fields Too Large" | "Unavailable For Legal Reasons" | "Internal Server Error" | "Not Implemented" | "Bad Gateway" | "Service Unavailable" | "Gateway Timeout" | "HTTP Version Not Supported" | "Variant Also Negotiates" | "Insufficient Storage" | "Loop Detected" | "Not Extended" | "Network Authentication Required" ? {
                    readonly Continue: 100;
                    readonly "Switching Protocols": 101;
                    readonly Processing: 102;
                    readonly "Early Hints": 103;
                    readonly OK: 200;
                    readonly Created: 201;
                    readonly Accepted: 202;
                    readonly "Non-Authoritative Information": 203;
                    readonly "No Content": 204;
                    readonly "Reset Content": 205;
                    readonly "Partial Content": 206;
                    readonly "Multi-Status": 207;
                    readonly "Already Reported": 208;
                    readonly "Multiple Choices": 300;
                    readonly "Moved Permanently": 301;
                    readonly Found: 302;
                    readonly "See Other": 303;
                    readonly "Not Modified": 304;
                    readonly "Temporary Redirect": 307;
                    readonly "Permanent Redirect": 308;
                    readonly "Bad Request": 400;
                    readonly Unauthorized: 401;
                    readonly "Payment Required": 402;
                    readonly Forbidden: 403;
                    readonly "Not Found": 404;
                    readonly "Method Not Allowed": 405;
                    readonly "Not Acceptable": 406;
                    readonly "Proxy Authentication Required": 407;
                    readonly "Request Timeout": 408;
                    readonly Conflict: 409;
                    readonly Gone: 410;
                    readonly "Length Required": 411;
                    readonly "Precondition Failed": 412;
                    readonly "Payload Too Large": 413;
                    readonly "URI Too Long": 414;
                    readonly "Unsupported Media Type": 415;
                    readonly "Range Not Satisfiable": 416;
                    readonly "Expectation Failed": 417;
                    readonly "I'm a teapot": 418;
                    readonly "Enhance Your Calm": 420;
                    readonly "Misdirected Request": 421;
                    readonly "Unprocessable Content": 422;
                    readonly Locked: 423;
                    readonly "Failed Dependency": 424;
                    readonly "Too Early": 425;
                    readonly "Upgrade Required": 426;
                    readonly "Precondition Required": 428;
                    readonly "Too Many Requests": 429;
                    readonly "Request Header Fields Too Large": 431;
                    readonly "Unavailable For Legal Reasons": 451;
                    readonly "Internal Server Error": 500;
                    readonly "Not Implemented": 501;
                    readonly "Bad Gateway": 502;
                    readonly "Service Unavailable": 503;
                    readonly "Gateway Timeout": 504;
                    readonly "HTTP Version Not Supported": 505;
                    readonly "Variant Also Negotiates": 506;
                    readonly "Insufficient Storage": 507;
                    readonly "Loop Detected": 508;
                    readonly "Not Extended": 510;
                    readonly "Network Authentication Required": 511;
                }[Code] : Code>;
            }) => Promise<{
                session: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    userId: string;
                    expiresAt: Date;
                    token: string;
                    ipAddress?: string | null | undefined | undefined;
                    userAgent?: string | null | undefined | undefined;
                };
                user: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined | undefined;
                    locale?: string | null | undefined;
                    role?: string | null | undefined;
                    accessUntil?: Date | null | undefined;
                };
            }>;
        };
        readonly marketer: {
            readonly resolve: ({ request }: {
                body: unknown;
                query: Record<string, string>;
                params: {};
                headers: Record<string, string | undefined>;
                cookie: Record<string, import("elysia").Cookie<unknown>>;
                server: import("elysia/universal/server").Server | null;
                redirect: import("elysia").redirect;
                set: {
                    headers: import("elysia").HTTPHeaders;
                    status?: number | keyof import("elysia").StatusMap;
                    redirect?: string;
                    cookie?: Record<string, import("elysia/cookies").ElysiaCookie>;
                };
                path: string;
                route: string;
                request: Request;
                store: {};
                status: <const Code extends number | keyof import("elysia").StatusMap, const T = Code extends 300 | 100 | 101 | 102 | 103 | 200 | 201 | 202 | 203 | 204 | 205 | 206 | 207 | 208 | 301 | 302 | 303 | 304 | 307 | 308 | 400 | 401 | 402 | 403 | 404 | 405 | 406 | 407 | 408 | 409 | 410 | 411 | 412 | 413 | 414 | 415 | 416 | 417 | 418 | 421 | 422 | 423 | 424 | 425 | 426 | 428 | 429 | 431 | 451 | 500 | 501 | 502 | 503 | 504 | 505 | 506 | 507 | 508 | 510 | 511 | 420 ? {
                    readonly 100: "Continue";
                    readonly 101: "Switching Protocols";
                    readonly 102: "Processing";
                    readonly 103: "Early Hints";
                    readonly 200: "OK";
                    readonly 201: "Created";
                    readonly 202: "Accepted";
                    readonly 203: "Non-Authoritative Information";
                    readonly 204: "No Content";
                    readonly 205: "Reset Content";
                    readonly 206: "Partial Content";
                    readonly 207: "Multi-Status";
                    readonly 208: "Already Reported";
                    readonly 300: "Multiple Choices";
                    readonly 301: "Moved Permanently";
                    readonly 302: "Found";
                    readonly 303: "See Other";
                    readonly 304: "Not Modified";
                    readonly 307: "Temporary Redirect";
                    readonly 308: "Permanent Redirect";
                    readonly 400: "Bad Request";
                    readonly 401: "Unauthorized";
                    readonly 402: "Payment Required";
                    readonly 403: "Forbidden";
                    readonly 404: "Not Found";
                    readonly 405: "Method Not Allowed";
                    readonly 406: "Not Acceptable";
                    readonly 407: "Proxy Authentication Required";
                    readonly 408: "Request Timeout";
                    readonly 409: "Conflict";
                    readonly 410: "Gone";
                    readonly 411: "Length Required";
                    readonly 412: "Precondition Failed";
                    readonly 413: "Payload Too Large";
                    readonly 414: "URI Too Long";
                    readonly 415: "Unsupported Media Type";
                    readonly 416: "Range Not Satisfiable";
                    readonly 417: "Expectation Failed";
                    readonly 418: "I'm a teapot";
                    readonly 420: "Enhance Your Calm";
                    readonly 421: "Misdirected Request";
                    readonly 422: "Unprocessable Content";
                    readonly 423: "Locked";
                    readonly 424: "Failed Dependency";
                    readonly 425: "Too Early";
                    readonly 426: "Upgrade Required";
                    readonly 428: "Precondition Required";
                    readonly 429: "Too Many Requests";
                    readonly 431: "Request Header Fields Too Large";
                    readonly 451: "Unavailable For Legal Reasons";
                    readonly 500: "Internal Server Error";
                    readonly 501: "Not Implemented";
                    readonly 502: "Bad Gateway";
                    readonly 503: "Service Unavailable";
                    readonly 504: "Gateway Timeout";
                    readonly 505: "HTTP Version Not Supported";
                    readonly 506: "Variant Also Negotiates";
                    readonly 507: "Insufficient Storage";
                    readonly 508: "Loop Detected";
                    readonly 510: "Not Extended";
                    readonly 511: "Network Authentication Required";
                }[Code] : Code>(code: Code, response?: T) => import("elysia").ElysiaCustomStatusResponse<Code, T, Code extends "Continue" | "Switching Protocols" | "Processing" | "Early Hints" | "OK" | "Created" | "Accepted" | "Non-Authoritative Information" | "No Content" | "Reset Content" | "Partial Content" | "Multi-Status" | "Already Reported" | "Multiple Choices" | "Moved Permanently" | "Found" | "See Other" | "Not Modified" | "Temporary Redirect" | "Permanent Redirect" | "Bad Request" | "Unauthorized" | "Payment Required" | "Forbidden" | "Not Found" | "Method Not Allowed" | "Not Acceptable" | "Proxy Authentication Required" | "Request Timeout" | "Conflict" | "Gone" | "Length Required" | "Precondition Failed" | "Payload Too Large" | "URI Too Long" | "Unsupported Media Type" | "Range Not Satisfiable" | "Expectation Failed" | "I'm a teapot" | "Enhance Your Calm" | "Misdirected Request" | "Unprocessable Content" | "Locked" | "Failed Dependency" | "Too Early" | "Upgrade Required" | "Precondition Required" | "Too Many Requests" | "Request Header Fields Too Large" | "Unavailable For Legal Reasons" | "Internal Server Error" | "Not Implemented" | "Bad Gateway" | "Service Unavailable" | "Gateway Timeout" | "HTTP Version Not Supported" | "Variant Also Negotiates" | "Insufficient Storage" | "Loop Detected" | "Not Extended" | "Network Authentication Required" ? {
                    readonly Continue: 100;
                    readonly "Switching Protocols": 101;
                    readonly Processing: 102;
                    readonly "Early Hints": 103;
                    readonly OK: 200;
                    readonly Created: 201;
                    readonly Accepted: 202;
                    readonly "Non-Authoritative Information": 203;
                    readonly "No Content": 204;
                    readonly "Reset Content": 205;
                    readonly "Partial Content": 206;
                    readonly "Multi-Status": 207;
                    readonly "Already Reported": 208;
                    readonly "Multiple Choices": 300;
                    readonly "Moved Permanently": 301;
                    readonly Found: 302;
                    readonly "See Other": 303;
                    readonly "Not Modified": 304;
                    readonly "Temporary Redirect": 307;
                    readonly "Permanent Redirect": 308;
                    readonly "Bad Request": 400;
                    readonly Unauthorized: 401;
                    readonly "Payment Required": 402;
                    readonly Forbidden: 403;
                    readonly "Not Found": 404;
                    readonly "Method Not Allowed": 405;
                    readonly "Not Acceptable": 406;
                    readonly "Proxy Authentication Required": 407;
                    readonly "Request Timeout": 408;
                    readonly Conflict: 409;
                    readonly Gone: 410;
                    readonly "Length Required": 411;
                    readonly "Precondition Failed": 412;
                    readonly "Payload Too Large": 413;
                    readonly "URI Too Long": 414;
                    readonly "Unsupported Media Type": 415;
                    readonly "Range Not Satisfiable": 416;
                    readonly "Expectation Failed": 417;
                    readonly "I'm a teapot": 418;
                    readonly "Enhance Your Calm": 420;
                    readonly "Misdirected Request": 421;
                    readonly "Unprocessable Content": 422;
                    readonly Locked: 423;
                    readonly "Failed Dependency": 424;
                    readonly "Too Early": 425;
                    readonly "Upgrade Required": 426;
                    readonly "Precondition Required": 428;
                    readonly "Too Many Requests": 429;
                    readonly "Request Header Fields Too Large": 431;
                    readonly "Unavailable For Legal Reasons": 451;
                    readonly "Internal Server Error": 500;
                    readonly "Not Implemented": 501;
                    readonly "Bad Gateway": 502;
                    readonly "Service Unavailable": 503;
                    readonly "Gateway Timeout": 504;
                    readonly "HTTP Version Not Supported": 505;
                    readonly "Variant Also Negotiates": 506;
                    readonly "Insufficient Storage": 507;
                    readonly "Loop Detected": 508;
                    readonly "Not Extended": 510;
                    readonly "Network Authentication Required": 511;
                }[Code] : Code>;
            }) => Promise<{
                marketer: {
                    tier: string;
                    id: string;
                    active: boolean;
                    userId: string;
                    handle: string;
                    promoCode: string;
                    codeSecret: string;
                    payoutDetails: string | null;
                    createdAt: Date;
                    updatedAt: Date;
                    tierNote: string | null;
                    showOnPartners: boolean;
                };
                session: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    userId: string;
                    expiresAt: Date;
                    token: string;
                    ipAddress?: string | null | undefined | undefined;
                    userAgent?: string | null | undefined | undefined;
                };
                user: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined | undefined;
                    locale?: string | null | undefined;
                    role?: string | null | undefined;
                    accessUntil?: Date | null | undefined;
                };
            }>;
        };
    };
    parser: {};
    response: {};
}, {
    api: {
        me: {};
    };
} & {
    api: {
        me: {
            get: {
                body: {};
                params: {};
                query: {};
                headers: {};
                response: {
                    200: {
                        id: string;
                        name: string;
                        email: string;
                        role: "STUDENT" | "ADMIN";
                        accessUntil: Date | null;
                        locale: "id" | "en";
                    };
                };
            };
        };
    };
} & {
    api: {
        me: {
            patch: {
                body: {
                    locale: "id" | "en";
                };
                params: {};
                query: {};
                headers: {};
                response: {
                    200: {
                        id: string;
                        name: string;
                        email: string;
                        role: "STUDENT" | "ADMIN";
                        accessUntil: Date | null;
                        locale: "id" | "en";
                    };
                    422: {
                        type: "validation";
                        on: string;
                        summary?: string;
                        message?: string;
                        found?: unknown;
                        property?: string;
                        expected?: string;
                    };
                };
            };
        };
    };
} & {
    api: {
        lessons: {
            get: {
                body: unknown;
                params: {};
                query: {
                    locale?: "id" | "en" | undefined;
                };
                headers: unknown;
                response: {
                    200: {
                        locale: "id" | "en";
                        stages: {
                            stage: number;
                            title: string;
                            isFree: boolean;
                            modules: {
                                id: string;
                                title: string;
                                lessons: {
                                    title: string;
                                    slug: string;
                                    isFree: boolean;
                                    estimatedMinutes: number;
                                    locked: boolean;
                                    fallbackLocale?: "id";
                                }[];
                            }[];
                        }[];
                    };
                    422: {
                        type: "validation";
                        on: string;
                        summary?: string;
                        message?: string;
                        found?: unknown;
                        property?: string;
                        expected?: string;
                    };
                };
            };
        };
    };
} & {
    api: {
        lessons: {
            ":slug": {
                get: {
                    body: unknown;
                    params: {
                        slug: string;
                    };
                    query: {
                        locale?: "id" | "en" | undefined;
                    };
                    headers: unknown;
                    response: {
                        200: {
                            frontmatter: {
                                title: string;
                                slug: string;
                                stage: number;
                                module: string;
                                order: number;
                                isFree: boolean;
                                estimatedMinutes: number;
                                description: string;
                            };
                            source: string;
                            fallbackLocale?: "id" | undefined;
                            locale: "id" | "en";
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        progress: {
            get: {
                body: {};
                params: {};
                query: {};
                headers: {};
                response: {
                    200: {
                        completed: {
                            slug: string;
                            completedAt: Date;
                        }[];
                        stages: {
                            percent: number;
                            stage: number;
                            total: number;
                            completed: number;
                        }[];
                        overall: number;
                        streak: {
                            current: number;
                            longest: number;
                            activeToday: boolean;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        progress: {
            ":slug": {
                complete: {
                    post: {
                        body: {};
                        params: {
                            slug: string;
                        };
                        query: {};
                        headers: {};
                        response: {
                            200: {
                                slug: string;
                                completedAt: Date;
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        quiz: {
            ":slug": {
                attempts: {
                    post: {
                        body: {
                            score: number;
                            answers: (number | null)[];
                        };
                        params: {
                            slug: string;
                        };
                        query: {};
                        headers: {};
                        response: {
                            200: {
                                id: string;
                                slug: string;
                                score: number;
                                createdAt: Date;
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        payments: {};
    };
} & {
    api: {
        payments: {
            pass: {
                get: {
                    body: {};
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            id: string;
                            days: number;
                            price: number;
                            currency: "IDR";
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        payments: {
            offer: {
                get: {
                    body: {};
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            offer: {
                                code: string;
                                via: "code" | "referral";
                                listPrice: number;
                                discount: number;
                                amount: number;
                                discountPercent: number;
                            } | null;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        payments: {
            code: {
                post: {
                    body: {
                        code: string;
                    };
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            code: string;
                            listPrice: number;
                            discount: number;
                            amount: number;
                            discountPercent: number;
                            via: "code" | "referral";
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        payments: {
            checkout: {
                post: {
                    body: {
                        code?: string | undefined;
                        method: "QRIS" | "VIRTUAL_ACCOUNT_BCA" | "VIRTUAL_ACCOUNT_BANK_MANDIRI" | "VIRTUAL_ACCOUNT_BRI" | "VIRTUAL_ACCOUNT_BNI" | "VIRTUAL_ACCOUNT_BANK_PERMATA" | "EMONEY_SHOPEE_PAY" | "EMONEY_OVO" | "EMONEY_DANA" | "CREDIT_CARD";
                    };
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            redirectUrl: string;
                            orderId: string;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        payments: {
            orders: {
                get: {
                    body: {};
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            orderId: string;
                            amount: number;
                            status: "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "REFUNDED";
                            paymentType: string | null;
                            createdAt: Date;
                            paidAt: Date | null;
                            payUntil: Date;
                            paymentUrl: string | null;
                        }[];
                    };
                };
            };
        };
    };
} & {
    api: {
        payments: {
            orders: {
                ":orderId": {
                    get: {
                        body: {};
                        params: {
                            orderId: string;
                        };
                        query: {};
                        headers: {};
                        response: {
                            200: {
                                orderId: string;
                                amount: number;
                                status: "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "REFUNDED";
                                paymentType: string | null;
                                createdAt: Date;
                                paidAt: Date | null;
                                payUntil: Date;
                                paymentUrl: string | null;
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        payments: {
            orders: {
                ":orderId": {
                    sync: {
                        post: {
                            body: {};
                            params: {
                                orderId: string;
                            };
                            query: {};
                            headers: {};
                            response: {
                                200: {
                                    orderId: string;
                                    amount: number;
                                    status: "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "REFUNDED";
                                    paymentType: string | null;
                                    createdAt: Date;
                                    paidAt: Date | null;
                                    payUntil: Date;
                                    paymentUrl: string | null;
                                };
                                422: {
                                    type: "validation";
                                    on: string;
                                    summary?: string;
                                    message?: string;
                                    found?: unknown;
                                    property?: string;
                                    expected?: string;
                                };
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        payments: {
            doku: {
                notification: {
                    post: {
                        body: string;
                        params: {};
                        query: {};
                        headers: {};
                        response: {
                            200: {
                                ok: boolean;
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {};
    };
} & {
    api: {
        admin: {
            users: {
                get: {
                    body: {};
                    params: {};
                    query: {
                        filter?: undefined;
                        page?: number | undefined;
                        limit?: number | undefined;
                        q?: string | undefined;
                    };
                    headers: {};
                    response: {
                        200: {
                            users: {
                                lessonsDone: number;
                                marketerHandle: string | null;
                                id: string;
                                name: string;
                                email: string;
                                emailVerified: boolean;
                                role: "STUDENT" | "ADMIN";
                                accessUntil: Date | null;
                                hasAccess: boolean;
                                locale: "id" | "en";
                                createdAt: Date;
                            }[];
                            total: number;
                            page: number;
                            limit: number;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            users: {
                ":id": {
                    get: {
                        body: {};
                        params: {
                            id: string;
                        };
                        query: {};
                        headers: {};
                        response: {
                            200: {
                                marketer: {
                                    id: string;
                                    active: boolean;
                                    handle: string;
                                } | null;
                                lastActive: Date | null;
                                stages: {
                                    stage: number;
                                    total: number;
                                    done: number;
                                }[];
                                orders: {
                                    orderId: string;
                                    amount: number;
                                    listPrice: number | null;
                                    discount: number;
                                    status: "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "REFUNDED";
                                    paymentType: string | null;
                                    createdAt: Date;
                                    paidAt: Date | null;
                                    code: string | null;
                                    marketer: {
                                        id: string;
                                        handle: string;
                                    } | null;
                                }[];
                                grants: {
                                    id: string;
                                    days: number;
                                    reason: string;
                                    by: string;
                                    createdAt: Date;
                                }[];
                                id: string;
                                name: string;
                                email: string;
                                emailVerified: boolean;
                                role: "STUDENT" | "ADMIN";
                                accessUntil: Date | null;
                                hasAccess: boolean;
                                locale: "id" | "en";
                                createdAt: Date;
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            orders: {
                get: {
                    body: {};
                    params: {};
                    query: {
                        page?: number | undefined;
                        status?: undefined;
                        limit?: number | undefined;
                        q?: string | undefined;
                    };
                    headers: {};
                    response: {
                        200: {
                            orders: {
                                orderId: string;
                                amount: number;
                                status: "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "REFUNDED";
                                paymentType: string | null;
                                providerTransactionId: string | null;
                                createdAt: Date;
                                paidAt: Date | null;
                                user: {
                                    id: string;
                                    name: string;
                                    email: string;
                                };
                                code: string | null;
                                discount: number;
                            }[];
                            total: number;
                            page: number;
                            limit: number;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            stats: {
                get: {
                    body: {};
                    params: {};
                    query: {
                        from?: string | undefined;
                        to?: string | undefined;
                    };
                    headers: {};
                    response: {
                        200: {
                            from: string;
                            to: string;
                            today: string;
                            days: number;
                            revenue: {
                                allTime: number;
                                allTimeOrders: number;
                                window: number;
                                windowOrders: number;
                                previousWindow: number;
                                daily: {
                                    date: string;
                                    amount: number;
                                    orders: number;
                                    referred: number;
                                }[];
                            };
                            users: {
                                total: number;
                                activePasses: number;
                                newInWindow: number;
                            };
                            lessons: {
                                slug: string;
                                title: string;
                                module: string;
                                stage: number;
                                completions: number;
                                quizAttempts: number;
                                avgQuizScore: number | null;
                            }[];
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            users: {
                ":id": {
                    access: {
                        post: {
                            body: {
                                days: number;
                                reason: string;
                                action: "grant";
                            } | {
                                reason: string;
                                action: "revoke";
                            };
                            params: {
                                id: string;
                            };
                            query: {};
                            headers: {};
                            response: {
                                200: {
                                    id: string;
                                    name: string;
                                    email: string;
                                    emailVerified: boolean;
                                    role: "STUDENT" | "ADMIN";
                                    accessUntil: Date | null;
                                    hasAccess: boolean;
                                    locale: "id" | "en";
                                    createdAt: Date;
                                };
                                422: {
                                    type: "validation";
                                    on: string;
                                    summary?: string;
                                    message?: string;
                                    found?: unknown;
                                    property?: string;
                                    expected?: string;
                                };
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            pricing: {
                get: {
                    body: {};
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            passPrice: number;
                            discountPercent: number;
                            commissionPercent: number;
                            updatedAt: Date;
                            updatedBy: {
                                name: string;
                                email: string;
                            } | null;
                            source: "admin";
                        } | {
                            passPrice: number;
                            discountPercent: number;
                            commissionPercent: number;
                            updatedAt: null;
                            updatedBy: null;
                            source: "env";
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            pricing: {
                put: {
                    body: {
                        passPrice: number;
                        discountPercent: number;
                        commissionPercent: number;
                    };
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            passPrice: number;
                            discountPercent: number;
                            commissionPercent: number;
                            updatedAt: Date;
                            updatedBy: {
                                name: string;
                                email: string;
                            } | null;
                            source: "admin";
                        } | {
                            passPrice: number;
                            discountPercent: number;
                            commissionPercent: number;
                            updatedAt: null;
                            updatedBy: null;
                            source: "env";
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            attention: {
                get: {
                    body: {};
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            payouts: {
                                id: string;
                                name: string;
                                amount: number;
                            }[];
                            openFlags: number;
                            failedPayments: number;
                            stuckPayments: number;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            marketers: {
                "payouts.csv": {
                    get: {
                        body: {};
                        params: {};
                        query: {};
                        headers: {};
                        response: {
                            200: Response;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            marketers: {
                get: {
                    body: {};
                    params: {};
                    query: {
                        page?: number | undefined;
                        limit?: number | undefined;
                        q?: string | undefined;
                        owing?: boolean | undefined;
                    };
                    headers: {};
                    response: {
                        200: {
                            marketers: {
                                earnings: {
                                    buyers: number;
                                    pending: number;
                                    payable: number;
                                    paid: number;
                                };
                                payoutDue: boolean;
                                tier: "STARTER" | "SILVER" | "GOLD";
                                tierNote: string | null;
                                id: string;
                                handle: string;
                                promoCode: string;
                                active: boolean;
                                createdAt: Date;
                                user: {
                                    id: string;
                                    name: string;
                                    email: string;
                                };
                                bank: {
                                    bankName: string;
                                    accountNumber: string;
                                    accountName: string;
                                    nik: string | null;
                                    npwp: string | null;
                                } | null;
                                today: {
                                    code: string;
                                    rotatesAt: Date;
                                } | null;
                            }[];
                            total: number;
                            page: number;
                            limit: number;
                            owedTotal: number;
                            activeCount: number;
                            allCount: number;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            program: {
                get: {
                    body: {};
                    params: {};
                    query: {
                        months?: number | undefined;
                    };
                    headers: {};
                    response: {
                        200: {
                            months: {
                                month: string;
                                referredRevenue: number;
                                otherRevenue: number;
                                discountCost: number;
                                commissionCost: number;
                                referredPaidStudents: number;
                                costPerPaidStudent: number | null;
                            }[];
                            retention: {
                                referred: {
                                    payingStudents: number;
                                    month3: {
                                        cohort: number;
                                        percent: number | null;
                                    };
                                    month6: {
                                        cohort: number;
                                        percent: number | null;
                                    };
                                    lifetimeValue: number | null;
                                };
                                other: {
                                    payingStudents: number;
                                    month3: {
                                        cohort: number;
                                        percent: number | null;
                                    };
                                    month6: {
                                        cohort: number;
                                        percent: number | null;
                                    };
                                    lifetimeValue: number | null;
                                };
                            };
                            leaderboard: {
                                id: string;
                                handle: string;
                                name: string;
                                tier: "STARTER" | "SILVER" | "GOLD";
                                active: boolean;
                                activeStudents: number;
                            }[];
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            program: {
                flags: {
                    get: {
                        body: {};
                        params: {};
                        query: {};
                        headers: {};
                        response: {
                            200: {
                                flags: {
                                    review: {
                                        note: string;
                                        by: string;
                                        at: Date;
                                    } | null;
                                    key: string;
                                    kind: "SHARED_IP" | "REFUND_RATE" | "QUICK_REFUND";
                                    marketer: {
                                        id: string;
                                        handle: string;
                                        name: string;
                                    };
                                    detail: {
                                        users?: number;
                                        ip?: string;
                                        refunds?: number;
                                        payments?: number;
                                        percent?: number;
                                        orderId?: string;
                                        hours?: number;
                                    };
                                    commission: {
                                        id: string;
                                        amount: number;
                                        status: string;
                                    } | null;
                                }[];
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            program: {
                flags: {
                    review: {
                        post: {
                            body: {
                                key: string;
                                note: string;
                            };
                            params: {};
                            query: {};
                            headers: {};
                            response: {
                                200: {
                                    key: string;
                                    note: string;
                                    at: Date;
                                };
                                422: {
                                    type: "validation";
                                    on: string;
                                    summary?: string;
                                    message?: string;
                                    found?: unknown;
                                    property?: string;
                                    expected?: string;
                                };
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            commissions: {
                ":id": {
                    void: {
                        post: {
                            body: {
                                reason: string;
                            };
                            params: {
                                id: string;
                            };
                            query: {};
                            headers: {};
                            response: {
                                200: {
                                    id: string;
                                    status: "VOID";
                                };
                                422: {
                                    type: "validation";
                                    on: string;
                                    summary?: string;
                                    message?: string;
                                    found?: unknown;
                                    property?: string;
                                    expected?: string;
                                };
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            marketers: {
                funnel: {
                    get: {
                        body: {};
                        params: {};
                        query: {
                            days?: number | undefined;
                        };
                        headers: {};
                        response: {
                            200: {
                                days: number | null;
                                marketers: {
                                    clicks: number;
                                    signups: number;
                                    finishedStage1: number;
                                    firstPayments: number;
                                    refunds: number;
                                    activeStudents: number;
                                    id: string;
                                    handle: string;
                                    name: string;
                                    active: boolean;
                                }[];
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            marketers: {
                post: {
                    body: {
                        locale?: "id" | "en" | undefined;
                        lastName?: string | undefined;
                        email: string;
                        firstName: string;
                    };
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            invited: boolean;
                            emailSent: boolean;
                            tier: "STARTER" | "SILVER" | "GOLD";
                            tierNote: string | null;
                            id: string;
                            handle: string;
                            promoCode: string;
                            active: boolean;
                            createdAt: Date;
                            user: {
                                id: string;
                                name: string;
                                email: string;
                            };
                            bank: {
                                bankName: string;
                                accountNumber: string;
                                accountName: string;
                                nik: string | null;
                                npwp: string | null;
                            } | null;
                            today: {
                                code: string;
                                rotatesAt: Date;
                            } | null;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            marketers: {
                ":id": {
                    invite: {
                        post: {
                            body: {};
                            params: {
                                id: string;
                            };
                            query: {};
                            headers: {};
                            response: {
                                200: {
                                    sent: boolean;
                                };
                                422: {
                                    type: "validation";
                                    on: string;
                                    summary?: string;
                                    message?: string;
                                    found?: unknown;
                                    property?: string;
                                    expected?: string;
                                };
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            marketers: {
                ":id": {
                    patch: {
                        body: {
                            active?: boolean | undefined;
                            tier?: "STARTER" | "SILVER" | "GOLD" | undefined;
                            tierNote?: string | null | undefined;
                            resetCode?: true | undefined;
                        };
                        params: {
                            id: string;
                        };
                        query: {};
                        headers: {};
                        response: {
                            200: {
                                tier: "STARTER" | "SILVER" | "GOLD";
                                tierNote: string | null;
                                id: string;
                                handle: string;
                                promoCode: string;
                                active: boolean;
                                createdAt: Date;
                                user: {
                                    id: string;
                                    name: string;
                                    email: string;
                                };
                                bank: {
                                    bankName: string;
                                    accountNumber: string;
                                    accountName: string;
                                    nik: string | null;
                                    npwp: string | null;
                                } | null;
                                today: {
                                    code: string;
                                    rotatesAt: Date;
                                } | null;
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            marketers: {
                ":id": {
                    get: {
                        body: {};
                        params: {
                            id: string;
                        };
                        query: {
                            buyersPage?: number | undefined;
                            payoutsPage?: number | undefined;
                        };
                        headers: {};
                        response: {
                            200: {
                                daily: {
                                    date: string;
                                    amount: number;
                                    orders: number;
                                    referred: number;
                                }[];
                                hasPassword: boolean;
                                bank: {
                                    bankName: string;
                                    accountNumber: string;
                                    accountName: string;
                                    nik: string | null;
                                    npwp: string | null;
                                } | null;
                                earnings: {
                                    buyers: number;
                                    pending: number;
                                    payable: number;
                                    paid: number;
                                };
                                payout: {
                                    gross: number;
                                    taxPercent: number;
                                    tax: number;
                                    net: number;
                                    minimum: number;
                                    due: boolean;
                                };
                                tierProgress: {
                                    tier: "STARTER" | "SILVER" | "GOLD";
                                    renewalPercent: number;
                                    activeStudents: number;
                                    pinned: boolean;
                                    next: {
                                        tier: "SILVER" | "GOLD";
                                        needed: number;
                                    } | null;
                                };
                                bonuses: {
                                    status: string;
                                    id: string;
                                    note: string | null;
                                    amount: number;
                                    createdAt: Date;
                                }[];
                                orders: {
                                    createdAt: Date;
                                    paidAt: Date | null;
                                    commissionId: string | null;
                                    commission: number;
                                    commissionStatus: "PENDING" | "PAID" | "PAYABLE" | "VOID";
                                    commissionKind: "FIRST" | "RENEWAL" | "BONUS";
                                    orderId: string;
                                    user: {
                                        id: string;
                                        name: string;
                                        email: string;
                                    };
                                    code: string | null;
                                    status: "PENDING" | "PAID" | "REFUNDED";
                                    amount: number;
                                }[];
                                payouts: {
                                    id: string;
                                    amount: number;
                                    taxAmount: number;
                                    netAmount: number;
                                    reference: string;
                                    paidAt: Date;
                                    by: string;
                                    orders: number;
                                }[];
                                ordersTotal: number;
                                payoutsTotal: number;
                                buyersPage: number;
                                payoutsPage: number;
                                pageSize: number;
                                tier: "STARTER" | "SILVER" | "GOLD";
                                tierNote: string | null;
                                id: string;
                                handle: string;
                                promoCode: string;
                                active: boolean;
                                createdAt: Date;
                                user: {
                                    id: string;
                                    name: string;
                                    email: string;
                                };
                                today: {
                                    code: string;
                                    rotatesAt: Date;
                                } | null;
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            marketers: {
                ":id": {
                    payouts: {
                        post: {
                            body: {
                                amount: number;
                                reference: string;
                            };
                            params: {
                                id: string;
                            };
                            query: {};
                            headers: {};
                            response: {
                                200: {
                                    id: string;
                                    amount: number;
                                    taxAmount: number;
                                    netAmount: number;
                                    reference: string;
                                    paidAt: Date;
                                };
                                422: {
                                    type: "validation";
                                    on: string;
                                    summary?: string;
                                    message?: string;
                                    found?: unknown;
                                    property?: string;
                                    expected?: string;
                                };
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        marketer: {};
    };
} & {
    api: {
        marketer: {
            get: {
                body: {};
                params: {};
                query: {};
                headers: {};
                response: {
                    200: {
                        name: string;
                        handle: string;
                        active: boolean;
                        permanent: {
                            code: string;
                            path: string;
                        } | null;
                        today: {
                            code: string;
                            rotatesAt: Date;
                        } | null;
                        rates: {
                            discountPercent: number;
                            commissionPercent: number;
                            listPrice: number;
                            buyerPays: number;
                            commissionPerSale: number;
                        };
                        earnings: {
                            buyers: number;
                            pending: number;
                            payable: number;
                            paid: number;
                        };
                        bank: {
                            bankName: string;
                            accountNumber: string;
                            accountName: string;
                            nik: string | null;
                            npwp: string | null;
                        } | null;
                        payout: {
                            gross: number;
                            taxPercent: number;
                            tax: number;
                            net: number;
                            minimum: number;
                            due: boolean;
                        };
                        tier: {
                            tier: "STARTER" | "SILVER" | "GOLD";
                            renewalPercent: number;
                            activeStudents: number;
                            pinned: boolean;
                            next: {
                                tier: "SILVER" | "GOLD";
                                needed: number;
                            } | null;
                        };
                        bonuses: {
                            status: string;
                            id: string;
                            note: string | null;
                            amount: number;
                            createdAt: Date;
                        }[];
                        showOnPartners: boolean;
                    };
                };
            };
        };
    };
} & {
    api: {
        marketer: {
            referrals: {
                get: {
                    body: {};
                    params: {};
                    query: {
                        page?: number | undefined;
                        limit?: number | undefined;
                    };
                    headers: {};
                    response: {
                        200: {
                            referrals: {
                                createdAt: Date;
                                paidAt: Date | null;
                                commissionId: string | null;
                                commission: number;
                                commissionStatus: "PENDING" | "PAID" | "PAYABLE" | "VOID";
                                commissionKind: "FIRST" | "RENEWAL" | "BONUS";
                                id: string;
                                buyer: {
                                    name: string;
                                    email: string;
                                };
                                status: "PENDING" | "PAID" | "REFUNDED";
                                amount: number;
                            }[];
                            total: number;
                            page: number;
                            limit: number;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        marketer: {
            funnel: {
                get: {
                    body: {};
                    params: {};
                    query: {
                        days?: number | undefined;
                    };
                    headers: {};
                    response: {
                        200: {
                            days: number | null;
                            funnel: {
                                clicks: number;
                                signups: number;
                                finishedStage1: number;
                                firstPayments: number;
                                refunds: number;
                                activeStudents: number;
                            };
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        marketer: {
            payouts: {
                get: {
                    body: {};
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            payouts: {
                                id: string;
                                amount: number;
                                taxAmount: number;
                                netAmount: number;
                                reference: string;
                                paidAt: Date;
                                orders: number;
                            }[];
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        marketer: {
            partners: {
                put: {
                    body: {
                        show: boolean;
                    };
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            showOnPartners: boolean;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        marketer: {
            bank: {
                put: {
                    body: {
                        nik?: string | undefined;
                        npwp?: string | undefined;
                        bankName: string;
                        accountNumber: string;
                        accountName: string;
                    };
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            bankName: string;
                            accountNumber: string;
                            accountName: string;
                            nik: string | null;
                            npwp: string | null;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        referrals: {
            partners: {
                get: {
                    body: unknown;
                    params: {};
                    query: unknown;
                    headers: unknown;
                    response: {
                        200: {
                            partners: {
                                handle: string;
                                name: string;
                                path: string;
                            }[];
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        referrals: {
            ":handle": {
                get: {
                    body: unknown;
                    params: {
                        handle: string;
                    };
                    query: unknown;
                    headers: unknown;
                    response: {
                        200: {
                            handle: string;
                            name: string;
                            discountPercent: number;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        referrals: {
            ":handle": {
                visit: {
                    post: {
                        body: Partial<{
                            locale?: string | undefined;
                        }> | null;
                        params: {
                            handle: string;
                        };
                        query: unknown;
                        headers: unknown;
                        response: {
                            200: {
                                handle: string;
                                name: string;
                                discountPercent: number;
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    health: {
        get: {
            body: {};
            params: {};
            query: {};
            headers: {};
            response: {
                200: {
                    status: string;
                    database?: undefined;
                } | {
                    status: string;
                    database: string;
                };
            };
        };
    };
} & {
    api: {
        auth: {
            "*": {
                get: {
                    body: {};
                    params: {
                        "*": string;
                    };
                    query: {};
                    headers: {};
                    response: {
                        200: Response;
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        auth: {
            "*": {
                post: {
                    body: {};
                    params: {
                        "*": string;
                    };
                    query: {};
                    headers: {};
                    response: {
                        200: Response;
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
}, {
    derive: {};
    resolve: {};
    schema: {};
    standaloneSchema: {};
    response: {};
}, {
    derive: {};
    resolve: {};
    schema: {};
    standaloneSchema: {};
    response: {};
} & {
    derive: {};
    resolve: {};
    schema: {};
    standaloneSchema: {};
    response: {};
}>;
export declare const app: Elysia<"", {
    decorator: {};
    store: {};
    derive: {};
    resolve: {};
}, {
    typebox: {};
    error: {};
}, {
    schema: {};
    standaloneSchema: {};
    macro: {};
    macroFn: {};
    parser: {};
    response: {};
} & {
    schema: {};
    standaloneSchema: {};
    macro: {};
    macroFn: {};
    parser: {};
    response: {
        200: Response;
    };
} & {
    schema: {};
    standaloneSchema: {};
    macro: Partial<{
        readonly auth: boolean;
        readonly admin: boolean;
        readonly marketer: boolean;
    }>;
    macroFn: {
        readonly auth: {
            readonly resolve: ({ request }: {
                body: unknown;
                query: Record<string, string>;
                params: {};
                headers: Record<string, string | undefined>;
                cookie: Record<string, import("elysia").Cookie<unknown>>;
                server: import("elysia/universal/server").Server | null;
                redirect: import("elysia").redirect;
                set: {
                    headers: import("elysia").HTTPHeaders;
                    status?: number | keyof import("elysia").StatusMap;
                    redirect?: string;
                    cookie?: Record<string, import("elysia/cookies").ElysiaCookie>;
                };
                path: string;
                route: string;
                request: Request;
                store: {};
                status: <const Code extends number | keyof import("elysia").StatusMap, const T = Code extends 300 | 100 | 101 | 102 | 103 | 200 | 201 | 202 | 203 | 204 | 205 | 206 | 207 | 208 | 301 | 302 | 303 | 304 | 307 | 308 | 400 | 401 | 402 | 403 | 404 | 405 | 406 | 407 | 408 | 409 | 410 | 411 | 412 | 413 | 414 | 415 | 416 | 417 | 418 | 421 | 422 | 423 | 424 | 425 | 426 | 428 | 429 | 431 | 451 | 500 | 501 | 502 | 503 | 504 | 505 | 506 | 507 | 508 | 510 | 511 | 420 ? {
                    readonly 100: "Continue";
                    readonly 101: "Switching Protocols";
                    readonly 102: "Processing";
                    readonly 103: "Early Hints";
                    readonly 200: "OK";
                    readonly 201: "Created";
                    readonly 202: "Accepted";
                    readonly 203: "Non-Authoritative Information";
                    readonly 204: "No Content";
                    readonly 205: "Reset Content";
                    readonly 206: "Partial Content";
                    readonly 207: "Multi-Status";
                    readonly 208: "Already Reported";
                    readonly 300: "Multiple Choices";
                    readonly 301: "Moved Permanently";
                    readonly 302: "Found";
                    readonly 303: "See Other";
                    readonly 304: "Not Modified";
                    readonly 307: "Temporary Redirect";
                    readonly 308: "Permanent Redirect";
                    readonly 400: "Bad Request";
                    readonly 401: "Unauthorized";
                    readonly 402: "Payment Required";
                    readonly 403: "Forbidden";
                    readonly 404: "Not Found";
                    readonly 405: "Method Not Allowed";
                    readonly 406: "Not Acceptable";
                    readonly 407: "Proxy Authentication Required";
                    readonly 408: "Request Timeout";
                    readonly 409: "Conflict";
                    readonly 410: "Gone";
                    readonly 411: "Length Required";
                    readonly 412: "Precondition Failed";
                    readonly 413: "Payload Too Large";
                    readonly 414: "URI Too Long";
                    readonly 415: "Unsupported Media Type";
                    readonly 416: "Range Not Satisfiable";
                    readonly 417: "Expectation Failed";
                    readonly 418: "I'm a teapot";
                    readonly 420: "Enhance Your Calm";
                    readonly 421: "Misdirected Request";
                    readonly 422: "Unprocessable Content";
                    readonly 423: "Locked";
                    readonly 424: "Failed Dependency";
                    readonly 425: "Too Early";
                    readonly 426: "Upgrade Required";
                    readonly 428: "Precondition Required";
                    readonly 429: "Too Many Requests";
                    readonly 431: "Request Header Fields Too Large";
                    readonly 451: "Unavailable For Legal Reasons";
                    readonly 500: "Internal Server Error";
                    readonly 501: "Not Implemented";
                    readonly 502: "Bad Gateway";
                    readonly 503: "Service Unavailable";
                    readonly 504: "Gateway Timeout";
                    readonly 505: "HTTP Version Not Supported";
                    readonly 506: "Variant Also Negotiates";
                    readonly 507: "Insufficient Storage";
                    readonly 508: "Loop Detected";
                    readonly 510: "Not Extended";
                    readonly 511: "Network Authentication Required";
                }[Code] : Code>(code: Code, response?: T) => import("elysia").ElysiaCustomStatusResponse<Code, T, Code extends "Continue" | "Switching Protocols" | "Processing" | "Early Hints" | "OK" | "Created" | "Accepted" | "Non-Authoritative Information" | "No Content" | "Reset Content" | "Partial Content" | "Multi-Status" | "Already Reported" | "Multiple Choices" | "Moved Permanently" | "Found" | "See Other" | "Not Modified" | "Temporary Redirect" | "Permanent Redirect" | "Bad Request" | "Unauthorized" | "Payment Required" | "Forbidden" | "Not Found" | "Method Not Allowed" | "Not Acceptable" | "Proxy Authentication Required" | "Request Timeout" | "Conflict" | "Gone" | "Length Required" | "Precondition Failed" | "Payload Too Large" | "URI Too Long" | "Unsupported Media Type" | "Range Not Satisfiable" | "Expectation Failed" | "I'm a teapot" | "Enhance Your Calm" | "Misdirected Request" | "Unprocessable Content" | "Locked" | "Failed Dependency" | "Too Early" | "Upgrade Required" | "Precondition Required" | "Too Many Requests" | "Request Header Fields Too Large" | "Unavailable For Legal Reasons" | "Internal Server Error" | "Not Implemented" | "Bad Gateway" | "Service Unavailable" | "Gateway Timeout" | "HTTP Version Not Supported" | "Variant Also Negotiates" | "Insufficient Storage" | "Loop Detected" | "Not Extended" | "Network Authentication Required" ? {
                    readonly Continue: 100;
                    readonly "Switching Protocols": 101;
                    readonly Processing: 102;
                    readonly "Early Hints": 103;
                    readonly OK: 200;
                    readonly Created: 201;
                    readonly Accepted: 202;
                    readonly "Non-Authoritative Information": 203;
                    readonly "No Content": 204;
                    readonly "Reset Content": 205;
                    readonly "Partial Content": 206;
                    readonly "Multi-Status": 207;
                    readonly "Already Reported": 208;
                    readonly "Multiple Choices": 300;
                    readonly "Moved Permanently": 301;
                    readonly Found: 302;
                    readonly "See Other": 303;
                    readonly "Not Modified": 304;
                    readonly "Temporary Redirect": 307;
                    readonly "Permanent Redirect": 308;
                    readonly "Bad Request": 400;
                    readonly Unauthorized: 401;
                    readonly "Payment Required": 402;
                    readonly Forbidden: 403;
                    readonly "Not Found": 404;
                    readonly "Method Not Allowed": 405;
                    readonly "Not Acceptable": 406;
                    readonly "Proxy Authentication Required": 407;
                    readonly "Request Timeout": 408;
                    readonly Conflict: 409;
                    readonly Gone: 410;
                    readonly "Length Required": 411;
                    readonly "Precondition Failed": 412;
                    readonly "Payload Too Large": 413;
                    readonly "URI Too Long": 414;
                    readonly "Unsupported Media Type": 415;
                    readonly "Range Not Satisfiable": 416;
                    readonly "Expectation Failed": 417;
                    readonly "I'm a teapot": 418;
                    readonly "Enhance Your Calm": 420;
                    readonly "Misdirected Request": 421;
                    readonly "Unprocessable Content": 422;
                    readonly Locked: 423;
                    readonly "Failed Dependency": 424;
                    readonly "Too Early": 425;
                    readonly "Upgrade Required": 426;
                    readonly "Precondition Required": 428;
                    readonly "Too Many Requests": 429;
                    readonly "Request Header Fields Too Large": 431;
                    readonly "Unavailable For Legal Reasons": 451;
                    readonly "Internal Server Error": 500;
                    readonly "Not Implemented": 501;
                    readonly "Bad Gateway": 502;
                    readonly "Service Unavailable": 503;
                    readonly "Gateway Timeout": 504;
                    readonly "HTTP Version Not Supported": 505;
                    readonly "Variant Also Negotiates": 506;
                    readonly "Insufficient Storage": 507;
                    readonly "Loop Detected": 508;
                    readonly "Not Extended": 510;
                    readonly "Network Authentication Required": 511;
                }[Code] : Code>;
            }) => Promise<{
                session: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    userId: string;
                    expiresAt: Date;
                    token: string;
                    ipAddress?: string | null | undefined | undefined;
                    userAgent?: string | null | undefined | undefined;
                };
                user: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined | undefined;
                    locale?: string | null | undefined;
                    role?: string | null | undefined;
                    accessUntil?: Date | null | undefined;
                };
            }>;
        };
        readonly admin: {
            readonly resolve: ({ request }: {
                body: unknown;
                query: Record<string, string>;
                params: {};
                headers: Record<string, string | undefined>;
                cookie: Record<string, import("elysia").Cookie<unknown>>;
                server: import("elysia/universal/server").Server | null;
                redirect: import("elysia").redirect;
                set: {
                    headers: import("elysia").HTTPHeaders;
                    status?: number | keyof import("elysia").StatusMap;
                    redirect?: string;
                    cookie?: Record<string, import("elysia/cookies").ElysiaCookie>;
                };
                path: string;
                route: string;
                request: Request;
                store: {};
                status: <const Code extends number | keyof import("elysia").StatusMap, const T = Code extends 300 | 100 | 101 | 102 | 103 | 200 | 201 | 202 | 203 | 204 | 205 | 206 | 207 | 208 | 301 | 302 | 303 | 304 | 307 | 308 | 400 | 401 | 402 | 403 | 404 | 405 | 406 | 407 | 408 | 409 | 410 | 411 | 412 | 413 | 414 | 415 | 416 | 417 | 418 | 421 | 422 | 423 | 424 | 425 | 426 | 428 | 429 | 431 | 451 | 500 | 501 | 502 | 503 | 504 | 505 | 506 | 507 | 508 | 510 | 511 | 420 ? {
                    readonly 100: "Continue";
                    readonly 101: "Switching Protocols";
                    readonly 102: "Processing";
                    readonly 103: "Early Hints";
                    readonly 200: "OK";
                    readonly 201: "Created";
                    readonly 202: "Accepted";
                    readonly 203: "Non-Authoritative Information";
                    readonly 204: "No Content";
                    readonly 205: "Reset Content";
                    readonly 206: "Partial Content";
                    readonly 207: "Multi-Status";
                    readonly 208: "Already Reported";
                    readonly 300: "Multiple Choices";
                    readonly 301: "Moved Permanently";
                    readonly 302: "Found";
                    readonly 303: "See Other";
                    readonly 304: "Not Modified";
                    readonly 307: "Temporary Redirect";
                    readonly 308: "Permanent Redirect";
                    readonly 400: "Bad Request";
                    readonly 401: "Unauthorized";
                    readonly 402: "Payment Required";
                    readonly 403: "Forbidden";
                    readonly 404: "Not Found";
                    readonly 405: "Method Not Allowed";
                    readonly 406: "Not Acceptable";
                    readonly 407: "Proxy Authentication Required";
                    readonly 408: "Request Timeout";
                    readonly 409: "Conflict";
                    readonly 410: "Gone";
                    readonly 411: "Length Required";
                    readonly 412: "Precondition Failed";
                    readonly 413: "Payload Too Large";
                    readonly 414: "URI Too Long";
                    readonly 415: "Unsupported Media Type";
                    readonly 416: "Range Not Satisfiable";
                    readonly 417: "Expectation Failed";
                    readonly 418: "I'm a teapot";
                    readonly 420: "Enhance Your Calm";
                    readonly 421: "Misdirected Request";
                    readonly 422: "Unprocessable Content";
                    readonly 423: "Locked";
                    readonly 424: "Failed Dependency";
                    readonly 425: "Too Early";
                    readonly 426: "Upgrade Required";
                    readonly 428: "Precondition Required";
                    readonly 429: "Too Many Requests";
                    readonly 431: "Request Header Fields Too Large";
                    readonly 451: "Unavailable For Legal Reasons";
                    readonly 500: "Internal Server Error";
                    readonly 501: "Not Implemented";
                    readonly 502: "Bad Gateway";
                    readonly 503: "Service Unavailable";
                    readonly 504: "Gateway Timeout";
                    readonly 505: "HTTP Version Not Supported";
                    readonly 506: "Variant Also Negotiates";
                    readonly 507: "Insufficient Storage";
                    readonly 508: "Loop Detected";
                    readonly 510: "Not Extended";
                    readonly 511: "Network Authentication Required";
                }[Code] : Code>(code: Code, response?: T) => import("elysia").ElysiaCustomStatusResponse<Code, T, Code extends "Continue" | "Switching Protocols" | "Processing" | "Early Hints" | "OK" | "Created" | "Accepted" | "Non-Authoritative Information" | "No Content" | "Reset Content" | "Partial Content" | "Multi-Status" | "Already Reported" | "Multiple Choices" | "Moved Permanently" | "Found" | "See Other" | "Not Modified" | "Temporary Redirect" | "Permanent Redirect" | "Bad Request" | "Unauthorized" | "Payment Required" | "Forbidden" | "Not Found" | "Method Not Allowed" | "Not Acceptable" | "Proxy Authentication Required" | "Request Timeout" | "Conflict" | "Gone" | "Length Required" | "Precondition Failed" | "Payload Too Large" | "URI Too Long" | "Unsupported Media Type" | "Range Not Satisfiable" | "Expectation Failed" | "I'm a teapot" | "Enhance Your Calm" | "Misdirected Request" | "Unprocessable Content" | "Locked" | "Failed Dependency" | "Too Early" | "Upgrade Required" | "Precondition Required" | "Too Many Requests" | "Request Header Fields Too Large" | "Unavailable For Legal Reasons" | "Internal Server Error" | "Not Implemented" | "Bad Gateway" | "Service Unavailable" | "Gateway Timeout" | "HTTP Version Not Supported" | "Variant Also Negotiates" | "Insufficient Storage" | "Loop Detected" | "Not Extended" | "Network Authentication Required" ? {
                    readonly Continue: 100;
                    readonly "Switching Protocols": 101;
                    readonly Processing: 102;
                    readonly "Early Hints": 103;
                    readonly OK: 200;
                    readonly Created: 201;
                    readonly Accepted: 202;
                    readonly "Non-Authoritative Information": 203;
                    readonly "No Content": 204;
                    readonly "Reset Content": 205;
                    readonly "Partial Content": 206;
                    readonly "Multi-Status": 207;
                    readonly "Already Reported": 208;
                    readonly "Multiple Choices": 300;
                    readonly "Moved Permanently": 301;
                    readonly Found: 302;
                    readonly "See Other": 303;
                    readonly "Not Modified": 304;
                    readonly "Temporary Redirect": 307;
                    readonly "Permanent Redirect": 308;
                    readonly "Bad Request": 400;
                    readonly Unauthorized: 401;
                    readonly "Payment Required": 402;
                    readonly Forbidden: 403;
                    readonly "Not Found": 404;
                    readonly "Method Not Allowed": 405;
                    readonly "Not Acceptable": 406;
                    readonly "Proxy Authentication Required": 407;
                    readonly "Request Timeout": 408;
                    readonly Conflict: 409;
                    readonly Gone: 410;
                    readonly "Length Required": 411;
                    readonly "Precondition Failed": 412;
                    readonly "Payload Too Large": 413;
                    readonly "URI Too Long": 414;
                    readonly "Unsupported Media Type": 415;
                    readonly "Range Not Satisfiable": 416;
                    readonly "Expectation Failed": 417;
                    readonly "I'm a teapot": 418;
                    readonly "Enhance Your Calm": 420;
                    readonly "Misdirected Request": 421;
                    readonly "Unprocessable Content": 422;
                    readonly Locked: 423;
                    readonly "Failed Dependency": 424;
                    readonly "Too Early": 425;
                    readonly "Upgrade Required": 426;
                    readonly "Precondition Required": 428;
                    readonly "Too Many Requests": 429;
                    readonly "Request Header Fields Too Large": 431;
                    readonly "Unavailable For Legal Reasons": 451;
                    readonly "Internal Server Error": 500;
                    readonly "Not Implemented": 501;
                    readonly "Bad Gateway": 502;
                    readonly "Service Unavailable": 503;
                    readonly "Gateway Timeout": 504;
                    readonly "HTTP Version Not Supported": 505;
                    readonly "Variant Also Negotiates": 506;
                    readonly "Insufficient Storage": 507;
                    readonly "Loop Detected": 508;
                    readonly "Not Extended": 510;
                    readonly "Network Authentication Required": 511;
                }[Code] : Code>;
            }) => Promise<{
                session: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    userId: string;
                    expiresAt: Date;
                    token: string;
                    ipAddress?: string | null | undefined | undefined;
                    userAgent?: string | null | undefined | undefined;
                };
                user: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined | undefined;
                    locale?: string | null | undefined;
                    role?: string | null | undefined;
                    accessUntil?: Date | null | undefined;
                };
            }>;
        };
        readonly marketer: {
            readonly resolve: ({ request }: {
                body: unknown;
                query: Record<string, string>;
                params: {};
                headers: Record<string, string | undefined>;
                cookie: Record<string, import("elysia").Cookie<unknown>>;
                server: import("elysia/universal/server").Server | null;
                redirect: import("elysia").redirect;
                set: {
                    headers: import("elysia").HTTPHeaders;
                    status?: number | keyof import("elysia").StatusMap;
                    redirect?: string;
                    cookie?: Record<string, import("elysia/cookies").ElysiaCookie>;
                };
                path: string;
                route: string;
                request: Request;
                store: {};
                status: <const Code extends number | keyof import("elysia").StatusMap, const T = Code extends 300 | 100 | 101 | 102 | 103 | 200 | 201 | 202 | 203 | 204 | 205 | 206 | 207 | 208 | 301 | 302 | 303 | 304 | 307 | 308 | 400 | 401 | 402 | 403 | 404 | 405 | 406 | 407 | 408 | 409 | 410 | 411 | 412 | 413 | 414 | 415 | 416 | 417 | 418 | 421 | 422 | 423 | 424 | 425 | 426 | 428 | 429 | 431 | 451 | 500 | 501 | 502 | 503 | 504 | 505 | 506 | 507 | 508 | 510 | 511 | 420 ? {
                    readonly 100: "Continue";
                    readonly 101: "Switching Protocols";
                    readonly 102: "Processing";
                    readonly 103: "Early Hints";
                    readonly 200: "OK";
                    readonly 201: "Created";
                    readonly 202: "Accepted";
                    readonly 203: "Non-Authoritative Information";
                    readonly 204: "No Content";
                    readonly 205: "Reset Content";
                    readonly 206: "Partial Content";
                    readonly 207: "Multi-Status";
                    readonly 208: "Already Reported";
                    readonly 300: "Multiple Choices";
                    readonly 301: "Moved Permanently";
                    readonly 302: "Found";
                    readonly 303: "See Other";
                    readonly 304: "Not Modified";
                    readonly 307: "Temporary Redirect";
                    readonly 308: "Permanent Redirect";
                    readonly 400: "Bad Request";
                    readonly 401: "Unauthorized";
                    readonly 402: "Payment Required";
                    readonly 403: "Forbidden";
                    readonly 404: "Not Found";
                    readonly 405: "Method Not Allowed";
                    readonly 406: "Not Acceptable";
                    readonly 407: "Proxy Authentication Required";
                    readonly 408: "Request Timeout";
                    readonly 409: "Conflict";
                    readonly 410: "Gone";
                    readonly 411: "Length Required";
                    readonly 412: "Precondition Failed";
                    readonly 413: "Payload Too Large";
                    readonly 414: "URI Too Long";
                    readonly 415: "Unsupported Media Type";
                    readonly 416: "Range Not Satisfiable";
                    readonly 417: "Expectation Failed";
                    readonly 418: "I'm a teapot";
                    readonly 420: "Enhance Your Calm";
                    readonly 421: "Misdirected Request";
                    readonly 422: "Unprocessable Content";
                    readonly 423: "Locked";
                    readonly 424: "Failed Dependency";
                    readonly 425: "Too Early";
                    readonly 426: "Upgrade Required";
                    readonly 428: "Precondition Required";
                    readonly 429: "Too Many Requests";
                    readonly 431: "Request Header Fields Too Large";
                    readonly 451: "Unavailable For Legal Reasons";
                    readonly 500: "Internal Server Error";
                    readonly 501: "Not Implemented";
                    readonly 502: "Bad Gateway";
                    readonly 503: "Service Unavailable";
                    readonly 504: "Gateway Timeout";
                    readonly 505: "HTTP Version Not Supported";
                    readonly 506: "Variant Also Negotiates";
                    readonly 507: "Insufficient Storage";
                    readonly 508: "Loop Detected";
                    readonly 510: "Not Extended";
                    readonly 511: "Network Authentication Required";
                }[Code] : Code>(code: Code, response?: T) => import("elysia").ElysiaCustomStatusResponse<Code, T, Code extends "Continue" | "Switching Protocols" | "Processing" | "Early Hints" | "OK" | "Created" | "Accepted" | "Non-Authoritative Information" | "No Content" | "Reset Content" | "Partial Content" | "Multi-Status" | "Already Reported" | "Multiple Choices" | "Moved Permanently" | "Found" | "See Other" | "Not Modified" | "Temporary Redirect" | "Permanent Redirect" | "Bad Request" | "Unauthorized" | "Payment Required" | "Forbidden" | "Not Found" | "Method Not Allowed" | "Not Acceptable" | "Proxy Authentication Required" | "Request Timeout" | "Conflict" | "Gone" | "Length Required" | "Precondition Failed" | "Payload Too Large" | "URI Too Long" | "Unsupported Media Type" | "Range Not Satisfiable" | "Expectation Failed" | "I'm a teapot" | "Enhance Your Calm" | "Misdirected Request" | "Unprocessable Content" | "Locked" | "Failed Dependency" | "Too Early" | "Upgrade Required" | "Precondition Required" | "Too Many Requests" | "Request Header Fields Too Large" | "Unavailable For Legal Reasons" | "Internal Server Error" | "Not Implemented" | "Bad Gateway" | "Service Unavailable" | "Gateway Timeout" | "HTTP Version Not Supported" | "Variant Also Negotiates" | "Insufficient Storage" | "Loop Detected" | "Not Extended" | "Network Authentication Required" ? {
                    readonly Continue: 100;
                    readonly "Switching Protocols": 101;
                    readonly Processing: 102;
                    readonly "Early Hints": 103;
                    readonly OK: 200;
                    readonly Created: 201;
                    readonly Accepted: 202;
                    readonly "Non-Authoritative Information": 203;
                    readonly "No Content": 204;
                    readonly "Reset Content": 205;
                    readonly "Partial Content": 206;
                    readonly "Multi-Status": 207;
                    readonly "Already Reported": 208;
                    readonly "Multiple Choices": 300;
                    readonly "Moved Permanently": 301;
                    readonly Found: 302;
                    readonly "See Other": 303;
                    readonly "Not Modified": 304;
                    readonly "Temporary Redirect": 307;
                    readonly "Permanent Redirect": 308;
                    readonly "Bad Request": 400;
                    readonly Unauthorized: 401;
                    readonly "Payment Required": 402;
                    readonly Forbidden: 403;
                    readonly "Not Found": 404;
                    readonly "Method Not Allowed": 405;
                    readonly "Not Acceptable": 406;
                    readonly "Proxy Authentication Required": 407;
                    readonly "Request Timeout": 408;
                    readonly Conflict: 409;
                    readonly Gone: 410;
                    readonly "Length Required": 411;
                    readonly "Precondition Failed": 412;
                    readonly "Payload Too Large": 413;
                    readonly "URI Too Long": 414;
                    readonly "Unsupported Media Type": 415;
                    readonly "Range Not Satisfiable": 416;
                    readonly "Expectation Failed": 417;
                    readonly "I'm a teapot": 418;
                    readonly "Enhance Your Calm": 420;
                    readonly "Misdirected Request": 421;
                    readonly "Unprocessable Content": 422;
                    readonly Locked: 423;
                    readonly "Failed Dependency": 424;
                    readonly "Too Early": 425;
                    readonly "Upgrade Required": 426;
                    readonly "Precondition Required": 428;
                    readonly "Too Many Requests": 429;
                    readonly "Request Header Fields Too Large": 431;
                    readonly "Unavailable For Legal Reasons": 451;
                    readonly "Internal Server Error": 500;
                    readonly "Not Implemented": 501;
                    readonly "Bad Gateway": 502;
                    readonly "Service Unavailable": 503;
                    readonly "Gateway Timeout": 504;
                    readonly "HTTP Version Not Supported": 505;
                    readonly "Variant Also Negotiates": 506;
                    readonly "Insufficient Storage": 507;
                    readonly "Loop Detected": 508;
                    readonly "Not Extended": 510;
                    readonly "Network Authentication Required": 511;
                }[Code] : Code>;
            }) => Promise<{
                marketer: {
                    tier: string;
                    id: string;
                    active: boolean;
                    userId: string;
                    handle: string;
                    promoCode: string;
                    codeSecret: string;
                    payoutDetails: string | null;
                    createdAt: Date;
                    updatedAt: Date;
                    tierNote: string | null;
                    showOnPartners: boolean;
                };
                session: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    userId: string;
                    expiresAt: Date;
                    token: string;
                    ipAddress?: string | null | undefined | undefined;
                    userAgent?: string | null | undefined | undefined;
                };
                user: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    email: string;
                    emailVerified: boolean;
                    name: string;
                    image?: string | null | undefined | undefined;
                    locale?: string | null | undefined;
                    role?: string | null | undefined;
                    accessUntil?: Date | null | undefined;
                };
            }>;
        };
    };
    parser: {};
    response: {};
}, {
    api: {
        me: {};
    };
} & {
    api: {
        me: {
            get: {
                body: {};
                params: {};
                query: {};
                headers: {};
                response: {
                    200: {
                        id: string;
                        name: string;
                        email: string;
                        role: "STUDENT" | "ADMIN";
                        accessUntil: Date | null;
                        locale: "id" | "en";
                    };
                };
            };
        };
    };
} & {
    api: {
        me: {
            patch: {
                body: {
                    locale: "id" | "en";
                };
                params: {};
                query: {};
                headers: {};
                response: {
                    200: {
                        id: string;
                        name: string;
                        email: string;
                        role: "STUDENT" | "ADMIN";
                        accessUntil: Date | null;
                        locale: "id" | "en";
                    };
                    422: {
                        type: "validation";
                        on: string;
                        summary?: string;
                        message?: string;
                        found?: unknown;
                        property?: string;
                        expected?: string;
                    };
                };
            };
        };
    };
} & {
    api: {
        lessons: {
            get: {
                body: unknown;
                params: {};
                query: {
                    locale?: "id" | "en" | undefined;
                };
                headers: unknown;
                response: {
                    200: {
                        locale: "id" | "en";
                        stages: {
                            stage: number;
                            title: string;
                            isFree: boolean;
                            modules: {
                                id: string;
                                title: string;
                                lessons: {
                                    title: string;
                                    slug: string;
                                    isFree: boolean;
                                    estimatedMinutes: number;
                                    locked: boolean;
                                    fallbackLocale?: "id";
                                }[];
                            }[];
                        }[];
                    };
                    422: {
                        type: "validation";
                        on: string;
                        summary?: string;
                        message?: string;
                        found?: unknown;
                        property?: string;
                        expected?: string;
                    };
                };
            };
        };
    };
} & {
    api: {
        lessons: {
            ":slug": {
                get: {
                    body: unknown;
                    params: {
                        slug: string;
                    };
                    query: {
                        locale?: "id" | "en" | undefined;
                    };
                    headers: unknown;
                    response: {
                        200: {
                            frontmatter: {
                                title: string;
                                slug: string;
                                stage: number;
                                module: string;
                                order: number;
                                isFree: boolean;
                                estimatedMinutes: number;
                                description: string;
                            };
                            source: string;
                            fallbackLocale?: "id" | undefined;
                            locale: "id" | "en";
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        progress: {
            get: {
                body: {};
                params: {};
                query: {};
                headers: {};
                response: {
                    200: {
                        completed: {
                            slug: string;
                            completedAt: Date;
                        }[];
                        stages: {
                            percent: number;
                            stage: number;
                            total: number;
                            completed: number;
                        }[];
                        overall: number;
                        streak: {
                            current: number;
                            longest: number;
                            activeToday: boolean;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        progress: {
            ":slug": {
                complete: {
                    post: {
                        body: {};
                        params: {
                            slug: string;
                        };
                        query: {};
                        headers: {};
                        response: {
                            200: {
                                slug: string;
                                completedAt: Date;
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        quiz: {
            ":slug": {
                attempts: {
                    post: {
                        body: {
                            score: number;
                            answers: (number | null)[];
                        };
                        params: {
                            slug: string;
                        };
                        query: {};
                        headers: {};
                        response: {
                            200: {
                                id: string;
                                slug: string;
                                score: number;
                                createdAt: Date;
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        payments: {};
    };
} & {
    api: {
        payments: {
            pass: {
                get: {
                    body: {};
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            id: string;
                            days: number;
                            price: number;
                            currency: "IDR";
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        payments: {
            offer: {
                get: {
                    body: {};
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            offer: {
                                code: string;
                                via: "code" | "referral";
                                listPrice: number;
                                discount: number;
                                amount: number;
                                discountPercent: number;
                            } | null;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        payments: {
            code: {
                post: {
                    body: {
                        code: string;
                    };
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            code: string;
                            listPrice: number;
                            discount: number;
                            amount: number;
                            discountPercent: number;
                            via: "code" | "referral";
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        payments: {
            checkout: {
                post: {
                    body: {
                        code?: string | undefined;
                        method: "QRIS" | "VIRTUAL_ACCOUNT_BCA" | "VIRTUAL_ACCOUNT_BANK_MANDIRI" | "VIRTUAL_ACCOUNT_BRI" | "VIRTUAL_ACCOUNT_BNI" | "VIRTUAL_ACCOUNT_BANK_PERMATA" | "EMONEY_SHOPEE_PAY" | "EMONEY_OVO" | "EMONEY_DANA" | "CREDIT_CARD";
                    };
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            redirectUrl: string;
                            orderId: string;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        payments: {
            orders: {
                get: {
                    body: {};
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            orderId: string;
                            amount: number;
                            status: "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "REFUNDED";
                            paymentType: string | null;
                            createdAt: Date;
                            paidAt: Date | null;
                            payUntil: Date;
                            paymentUrl: string | null;
                        }[];
                    };
                };
            };
        };
    };
} & {
    api: {
        payments: {
            orders: {
                ":orderId": {
                    get: {
                        body: {};
                        params: {
                            orderId: string;
                        };
                        query: {};
                        headers: {};
                        response: {
                            200: {
                                orderId: string;
                                amount: number;
                                status: "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "REFUNDED";
                                paymentType: string | null;
                                createdAt: Date;
                                paidAt: Date | null;
                                payUntil: Date;
                                paymentUrl: string | null;
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        payments: {
            orders: {
                ":orderId": {
                    sync: {
                        post: {
                            body: {};
                            params: {
                                orderId: string;
                            };
                            query: {};
                            headers: {};
                            response: {
                                200: {
                                    orderId: string;
                                    amount: number;
                                    status: "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "REFUNDED";
                                    paymentType: string | null;
                                    createdAt: Date;
                                    paidAt: Date | null;
                                    payUntil: Date;
                                    paymentUrl: string | null;
                                };
                                422: {
                                    type: "validation";
                                    on: string;
                                    summary?: string;
                                    message?: string;
                                    found?: unknown;
                                    property?: string;
                                    expected?: string;
                                };
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        payments: {
            doku: {
                notification: {
                    post: {
                        body: string;
                        params: {};
                        query: {};
                        headers: {};
                        response: {
                            200: {
                                ok: boolean;
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {};
    };
} & {
    api: {
        admin: {
            users: {
                get: {
                    body: {};
                    params: {};
                    query: {
                        filter?: undefined;
                        page?: number | undefined;
                        limit?: number | undefined;
                        q?: string | undefined;
                    };
                    headers: {};
                    response: {
                        200: {
                            users: {
                                lessonsDone: number;
                                marketerHandle: string | null;
                                id: string;
                                name: string;
                                email: string;
                                emailVerified: boolean;
                                role: "STUDENT" | "ADMIN";
                                accessUntil: Date | null;
                                hasAccess: boolean;
                                locale: "id" | "en";
                                createdAt: Date;
                            }[];
                            total: number;
                            page: number;
                            limit: number;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            users: {
                ":id": {
                    get: {
                        body: {};
                        params: {
                            id: string;
                        };
                        query: {};
                        headers: {};
                        response: {
                            200: {
                                marketer: {
                                    id: string;
                                    active: boolean;
                                    handle: string;
                                } | null;
                                lastActive: Date | null;
                                stages: {
                                    stage: number;
                                    total: number;
                                    done: number;
                                }[];
                                orders: {
                                    orderId: string;
                                    amount: number;
                                    listPrice: number | null;
                                    discount: number;
                                    status: "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "REFUNDED";
                                    paymentType: string | null;
                                    createdAt: Date;
                                    paidAt: Date | null;
                                    code: string | null;
                                    marketer: {
                                        id: string;
                                        handle: string;
                                    } | null;
                                }[];
                                grants: {
                                    id: string;
                                    days: number;
                                    reason: string;
                                    by: string;
                                    createdAt: Date;
                                }[];
                                id: string;
                                name: string;
                                email: string;
                                emailVerified: boolean;
                                role: "STUDENT" | "ADMIN";
                                accessUntil: Date | null;
                                hasAccess: boolean;
                                locale: "id" | "en";
                                createdAt: Date;
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            orders: {
                get: {
                    body: {};
                    params: {};
                    query: {
                        page?: number | undefined;
                        status?: undefined;
                        limit?: number | undefined;
                        q?: string | undefined;
                    };
                    headers: {};
                    response: {
                        200: {
                            orders: {
                                orderId: string;
                                amount: number;
                                status: "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "REFUNDED";
                                paymentType: string | null;
                                providerTransactionId: string | null;
                                createdAt: Date;
                                paidAt: Date | null;
                                user: {
                                    id: string;
                                    name: string;
                                    email: string;
                                };
                                code: string | null;
                                discount: number;
                            }[];
                            total: number;
                            page: number;
                            limit: number;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            stats: {
                get: {
                    body: {};
                    params: {};
                    query: {
                        from?: string | undefined;
                        to?: string | undefined;
                    };
                    headers: {};
                    response: {
                        200: {
                            from: string;
                            to: string;
                            today: string;
                            days: number;
                            revenue: {
                                allTime: number;
                                allTimeOrders: number;
                                window: number;
                                windowOrders: number;
                                previousWindow: number;
                                daily: {
                                    date: string;
                                    amount: number;
                                    orders: number;
                                    referred: number;
                                }[];
                            };
                            users: {
                                total: number;
                                activePasses: number;
                                newInWindow: number;
                            };
                            lessons: {
                                slug: string;
                                title: string;
                                module: string;
                                stage: number;
                                completions: number;
                                quizAttempts: number;
                                avgQuizScore: number | null;
                            }[];
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            users: {
                ":id": {
                    access: {
                        post: {
                            body: {
                                days: number;
                                reason: string;
                                action: "grant";
                            } | {
                                reason: string;
                                action: "revoke";
                            };
                            params: {
                                id: string;
                            };
                            query: {};
                            headers: {};
                            response: {
                                200: {
                                    id: string;
                                    name: string;
                                    email: string;
                                    emailVerified: boolean;
                                    role: "STUDENT" | "ADMIN";
                                    accessUntil: Date | null;
                                    hasAccess: boolean;
                                    locale: "id" | "en";
                                    createdAt: Date;
                                };
                                422: {
                                    type: "validation";
                                    on: string;
                                    summary?: string;
                                    message?: string;
                                    found?: unknown;
                                    property?: string;
                                    expected?: string;
                                };
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            pricing: {
                get: {
                    body: {};
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            passPrice: number;
                            discountPercent: number;
                            commissionPercent: number;
                            updatedAt: Date;
                            updatedBy: {
                                name: string;
                                email: string;
                            } | null;
                            source: "admin";
                        } | {
                            passPrice: number;
                            discountPercent: number;
                            commissionPercent: number;
                            updatedAt: null;
                            updatedBy: null;
                            source: "env";
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            pricing: {
                put: {
                    body: {
                        passPrice: number;
                        discountPercent: number;
                        commissionPercent: number;
                    };
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            passPrice: number;
                            discountPercent: number;
                            commissionPercent: number;
                            updatedAt: Date;
                            updatedBy: {
                                name: string;
                                email: string;
                            } | null;
                            source: "admin";
                        } | {
                            passPrice: number;
                            discountPercent: number;
                            commissionPercent: number;
                            updatedAt: null;
                            updatedBy: null;
                            source: "env";
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            attention: {
                get: {
                    body: {};
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            payouts: {
                                id: string;
                                name: string;
                                amount: number;
                            }[];
                            openFlags: number;
                            failedPayments: number;
                            stuckPayments: number;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            marketers: {
                "payouts.csv": {
                    get: {
                        body: {};
                        params: {};
                        query: {};
                        headers: {};
                        response: {
                            200: Response;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            marketers: {
                get: {
                    body: {};
                    params: {};
                    query: {
                        page?: number | undefined;
                        limit?: number | undefined;
                        q?: string | undefined;
                        owing?: boolean | undefined;
                    };
                    headers: {};
                    response: {
                        200: {
                            marketers: {
                                earnings: {
                                    buyers: number;
                                    pending: number;
                                    payable: number;
                                    paid: number;
                                };
                                payoutDue: boolean;
                                tier: "STARTER" | "SILVER" | "GOLD";
                                tierNote: string | null;
                                id: string;
                                handle: string;
                                promoCode: string;
                                active: boolean;
                                createdAt: Date;
                                user: {
                                    id: string;
                                    name: string;
                                    email: string;
                                };
                                bank: {
                                    bankName: string;
                                    accountNumber: string;
                                    accountName: string;
                                    nik: string | null;
                                    npwp: string | null;
                                } | null;
                                today: {
                                    code: string;
                                    rotatesAt: Date;
                                } | null;
                            }[];
                            total: number;
                            page: number;
                            limit: number;
                            owedTotal: number;
                            activeCount: number;
                            allCount: number;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            program: {
                get: {
                    body: {};
                    params: {};
                    query: {
                        months?: number | undefined;
                    };
                    headers: {};
                    response: {
                        200: {
                            months: {
                                month: string;
                                referredRevenue: number;
                                otherRevenue: number;
                                discountCost: number;
                                commissionCost: number;
                                referredPaidStudents: number;
                                costPerPaidStudent: number | null;
                            }[];
                            retention: {
                                referred: {
                                    payingStudents: number;
                                    month3: {
                                        cohort: number;
                                        percent: number | null;
                                    };
                                    month6: {
                                        cohort: number;
                                        percent: number | null;
                                    };
                                    lifetimeValue: number | null;
                                };
                                other: {
                                    payingStudents: number;
                                    month3: {
                                        cohort: number;
                                        percent: number | null;
                                    };
                                    month6: {
                                        cohort: number;
                                        percent: number | null;
                                    };
                                    lifetimeValue: number | null;
                                };
                            };
                            leaderboard: {
                                id: string;
                                handle: string;
                                name: string;
                                tier: "STARTER" | "SILVER" | "GOLD";
                                active: boolean;
                                activeStudents: number;
                            }[];
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            program: {
                flags: {
                    get: {
                        body: {};
                        params: {};
                        query: {};
                        headers: {};
                        response: {
                            200: {
                                flags: {
                                    review: {
                                        note: string;
                                        by: string;
                                        at: Date;
                                    } | null;
                                    key: string;
                                    kind: "SHARED_IP" | "REFUND_RATE" | "QUICK_REFUND";
                                    marketer: {
                                        id: string;
                                        handle: string;
                                        name: string;
                                    };
                                    detail: {
                                        users?: number;
                                        ip?: string;
                                        refunds?: number;
                                        payments?: number;
                                        percent?: number;
                                        orderId?: string;
                                        hours?: number;
                                    };
                                    commission: {
                                        id: string;
                                        amount: number;
                                        status: string;
                                    } | null;
                                }[];
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            program: {
                flags: {
                    review: {
                        post: {
                            body: {
                                key: string;
                                note: string;
                            };
                            params: {};
                            query: {};
                            headers: {};
                            response: {
                                200: {
                                    key: string;
                                    note: string;
                                    at: Date;
                                };
                                422: {
                                    type: "validation";
                                    on: string;
                                    summary?: string;
                                    message?: string;
                                    found?: unknown;
                                    property?: string;
                                    expected?: string;
                                };
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            commissions: {
                ":id": {
                    void: {
                        post: {
                            body: {
                                reason: string;
                            };
                            params: {
                                id: string;
                            };
                            query: {};
                            headers: {};
                            response: {
                                200: {
                                    id: string;
                                    status: "VOID";
                                };
                                422: {
                                    type: "validation";
                                    on: string;
                                    summary?: string;
                                    message?: string;
                                    found?: unknown;
                                    property?: string;
                                    expected?: string;
                                };
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            marketers: {
                funnel: {
                    get: {
                        body: {};
                        params: {};
                        query: {
                            days?: number | undefined;
                        };
                        headers: {};
                        response: {
                            200: {
                                days: number | null;
                                marketers: {
                                    clicks: number;
                                    signups: number;
                                    finishedStage1: number;
                                    firstPayments: number;
                                    refunds: number;
                                    activeStudents: number;
                                    id: string;
                                    handle: string;
                                    name: string;
                                    active: boolean;
                                }[];
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            marketers: {
                post: {
                    body: {
                        locale?: "id" | "en" | undefined;
                        lastName?: string | undefined;
                        email: string;
                        firstName: string;
                    };
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            invited: boolean;
                            emailSent: boolean;
                            tier: "STARTER" | "SILVER" | "GOLD";
                            tierNote: string | null;
                            id: string;
                            handle: string;
                            promoCode: string;
                            active: boolean;
                            createdAt: Date;
                            user: {
                                id: string;
                                name: string;
                                email: string;
                            };
                            bank: {
                                bankName: string;
                                accountNumber: string;
                                accountName: string;
                                nik: string | null;
                                npwp: string | null;
                            } | null;
                            today: {
                                code: string;
                                rotatesAt: Date;
                            } | null;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            marketers: {
                ":id": {
                    invite: {
                        post: {
                            body: {};
                            params: {
                                id: string;
                            };
                            query: {};
                            headers: {};
                            response: {
                                200: {
                                    sent: boolean;
                                };
                                422: {
                                    type: "validation";
                                    on: string;
                                    summary?: string;
                                    message?: string;
                                    found?: unknown;
                                    property?: string;
                                    expected?: string;
                                };
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            marketers: {
                ":id": {
                    patch: {
                        body: {
                            active?: boolean | undefined;
                            tier?: "STARTER" | "SILVER" | "GOLD" | undefined;
                            tierNote?: string | null | undefined;
                            resetCode?: true | undefined;
                        };
                        params: {
                            id: string;
                        };
                        query: {};
                        headers: {};
                        response: {
                            200: {
                                tier: "STARTER" | "SILVER" | "GOLD";
                                tierNote: string | null;
                                id: string;
                                handle: string;
                                promoCode: string;
                                active: boolean;
                                createdAt: Date;
                                user: {
                                    id: string;
                                    name: string;
                                    email: string;
                                };
                                bank: {
                                    bankName: string;
                                    accountNumber: string;
                                    accountName: string;
                                    nik: string | null;
                                    npwp: string | null;
                                } | null;
                                today: {
                                    code: string;
                                    rotatesAt: Date;
                                } | null;
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            marketers: {
                ":id": {
                    get: {
                        body: {};
                        params: {
                            id: string;
                        };
                        query: {
                            buyersPage?: number | undefined;
                            payoutsPage?: number | undefined;
                        };
                        headers: {};
                        response: {
                            200: {
                                daily: {
                                    date: string;
                                    amount: number;
                                    orders: number;
                                    referred: number;
                                }[];
                                hasPassword: boolean;
                                bank: {
                                    bankName: string;
                                    accountNumber: string;
                                    accountName: string;
                                    nik: string | null;
                                    npwp: string | null;
                                } | null;
                                earnings: {
                                    buyers: number;
                                    pending: number;
                                    payable: number;
                                    paid: number;
                                };
                                payout: {
                                    gross: number;
                                    taxPercent: number;
                                    tax: number;
                                    net: number;
                                    minimum: number;
                                    due: boolean;
                                };
                                tierProgress: {
                                    tier: "STARTER" | "SILVER" | "GOLD";
                                    renewalPercent: number;
                                    activeStudents: number;
                                    pinned: boolean;
                                    next: {
                                        tier: "SILVER" | "GOLD";
                                        needed: number;
                                    } | null;
                                };
                                bonuses: {
                                    status: string;
                                    id: string;
                                    note: string | null;
                                    amount: number;
                                    createdAt: Date;
                                }[];
                                orders: {
                                    createdAt: Date;
                                    paidAt: Date | null;
                                    commissionId: string | null;
                                    commission: number;
                                    commissionStatus: "PENDING" | "PAID" | "PAYABLE" | "VOID";
                                    commissionKind: "FIRST" | "RENEWAL" | "BONUS";
                                    orderId: string;
                                    user: {
                                        id: string;
                                        name: string;
                                        email: string;
                                    };
                                    code: string | null;
                                    status: "PENDING" | "PAID" | "REFUNDED";
                                    amount: number;
                                }[];
                                payouts: {
                                    id: string;
                                    amount: number;
                                    taxAmount: number;
                                    netAmount: number;
                                    reference: string;
                                    paidAt: Date;
                                    by: string;
                                    orders: number;
                                }[];
                                ordersTotal: number;
                                payoutsTotal: number;
                                buyersPage: number;
                                payoutsPage: number;
                                pageSize: number;
                                tier: "STARTER" | "SILVER" | "GOLD";
                                tierNote: string | null;
                                id: string;
                                handle: string;
                                promoCode: string;
                                active: boolean;
                                createdAt: Date;
                                user: {
                                    id: string;
                                    name: string;
                                    email: string;
                                };
                                today: {
                                    code: string;
                                    rotatesAt: Date;
                                } | null;
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        admin: {
            marketers: {
                ":id": {
                    payouts: {
                        post: {
                            body: {
                                amount: number;
                                reference: string;
                            };
                            params: {
                                id: string;
                            };
                            query: {};
                            headers: {};
                            response: {
                                200: {
                                    id: string;
                                    amount: number;
                                    taxAmount: number;
                                    netAmount: number;
                                    reference: string;
                                    paidAt: Date;
                                };
                                422: {
                                    type: "validation";
                                    on: string;
                                    summary?: string;
                                    message?: string;
                                    found?: unknown;
                                    property?: string;
                                    expected?: string;
                                };
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        marketer: {};
    };
} & {
    api: {
        marketer: {
            get: {
                body: {};
                params: {};
                query: {};
                headers: {};
                response: {
                    200: {
                        name: string;
                        handle: string;
                        active: boolean;
                        permanent: {
                            code: string;
                            path: string;
                        } | null;
                        today: {
                            code: string;
                            rotatesAt: Date;
                        } | null;
                        rates: {
                            discountPercent: number;
                            commissionPercent: number;
                            listPrice: number;
                            buyerPays: number;
                            commissionPerSale: number;
                        };
                        earnings: {
                            buyers: number;
                            pending: number;
                            payable: number;
                            paid: number;
                        };
                        bank: {
                            bankName: string;
                            accountNumber: string;
                            accountName: string;
                            nik: string | null;
                            npwp: string | null;
                        } | null;
                        payout: {
                            gross: number;
                            taxPercent: number;
                            tax: number;
                            net: number;
                            minimum: number;
                            due: boolean;
                        };
                        tier: {
                            tier: "STARTER" | "SILVER" | "GOLD";
                            renewalPercent: number;
                            activeStudents: number;
                            pinned: boolean;
                            next: {
                                tier: "SILVER" | "GOLD";
                                needed: number;
                            } | null;
                        };
                        bonuses: {
                            status: string;
                            id: string;
                            note: string | null;
                            amount: number;
                            createdAt: Date;
                        }[];
                        showOnPartners: boolean;
                    };
                };
            };
        };
    };
} & {
    api: {
        marketer: {
            referrals: {
                get: {
                    body: {};
                    params: {};
                    query: {
                        page?: number | undefined;
                        limit?: number | undefined;
                    };
                    headers: {};
                    response: {
                        200: {
                            referrals: {
                                createdAt: Date;
                                paidAt: Date | null;
                                commissionId: string | null;
                                commission: number;
                                commissionStatus: "PENDING" | "PAID" | "PAYABLE" | "VOID";
                                commissionKind: "FIRST" | "RENEWAL" | "BONUS";
                                id: string;
                                buyer: {
                                    name: string;
                                    email: string;
                                };
                                status: "PENDING" | "PAID" | "REFUNDED";
                                amount: number;
                            }[];
                            total: number;
                            page: number;
                            limit: number;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        marketer: {
            funnel: {
                get: {
                    body: {};
                    params: {};
                    query: {
                        days?: number | undefined;
                    };
                    headers: {};
                    response: {
                        200: {
                            days: number | null;
                            funnel: {
                                clicks: number;
                                signups: number;
                                finishedStage1: number;
                                firstPayments: number;
                                refunds: number;
                                activeStudents: number;
                            };
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        marketer: {
            payouts: {
                get: {
                    body: {};
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            payouts: {
                                id: string;
                                amount: number;
                                taxAmount: number;
                                netAmount: number;
                                reference: string;
                                paidAt: Date;
                                orders: number;
                            }[];
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        marketer: {
            partners: {
                put: {
                    body: {
                        show: boolean;
                    };
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            showOnPartners: boolean;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        marketer: {
            bank: {
                put: {
                    body: {
                        nik?: string | undefined;
                        npwp?: string | undefined;
                        bankName: string;
                        accountNumber: string;
                        accountName: string;
                    };
                    params: {};
                    query: {};
                    headers: {};
                    response: {
                        200: {
                            bankName: string;
                            accountNumber: string;
                            accountName: string;
                            nik: string | null;
                            npwp: string | null;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        referrals: {
            partners: {
                get: {
                    body: unknown;
                    params: {};
                    query: unknown;
                    headers: unknown;
                    response: {
                        200: {
                            partners: {
                                handle: string;
                                name: string;
                                path: string;
                            }[];
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        referrals: {
            ":handle": {
                get: {
                    body: unknown;
                    params: {
                        handle: string;
                    };
                    query: unknown;
                    headers: unknown;
                    response: {
                        200: {
                            handle: string;
                            name: string;
                            discountPercent: number;
                        };
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        referrals: {
            ":handle": {
                visit: {
                    post: {
                        body: Partial<{
                            locale?: string | undefined;
                        }> | null;
                        params: {
                            handle: string;
                        };
                        query: unknown;
                        headers: unknown;
                        response: {
                            200: {
                                handle: string;
                                name: string;
                                discountPercent: number;
                            };
                            422: {
                                type: "validation";
                                on: string;
                                summary?: string;
                                message?: string;
                                found?: unknown;
                                property?: string;
                                expected?: string;
                            };
                        };
                    };
                };
            };
        };
    };
} & {
    health: {
        get: {
            body: {};
            params: {};
            query: {};
            headers: {};
            response: {
                200: {
                    status: string;
                    database?: undefined;
                } | {
                    status: string;
                    database: string;
                };
            };
        };
    };
} & {
    api: {
        auth: {
            "*": {
                get: {
                    body: {};
                    params: {
                        "*": string;
                    };
                    query: {};
                    headers: {};
                    response: {
                        200: Response;
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
} & {
    api: {
        auth: {
            "*": {
                post: {
                    body: {};
                    params: {
                        "*": string;
                    };
                    query: {};
                    headers: {};
                    response: {
                        200: Response;
                        422: {
                            type: "validation";
                            on: string;
                            summary?: string;
                            message?: string;
                            found?: unknown;
                            property?: string;
                            expected?: string;
                        };
                    };
                };
            };
        };
    };
}, {
    derive: {};
    resolve: {};
    schema: {};
    standaloneSchema: {};
    response: {};
}, {
    derive: {};
    resolve: {};
    schema: {};
    standaloneSchema: {};
    response: {};
} & {
    derive: {};
    resolve: {};
    schema: {};
    standaloneSchema: {};
    response: {};
}>;
/** Eden Treaty contract (published as @winstencoellins/pyground-api-types). */
export type App = typeof routes;
export {};
