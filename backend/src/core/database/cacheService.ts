export { isKvWriteAvailable, reportKvFailure } from './cacheKvAvailability';

export {
    get,
    set,
    setPersistent,
    setStrict,
    setIfAbsent,
    del,
    delByMatch,
    type SetIfAbsentResult
} from './cacheKvOps';

export { getSensitive, setSensitive, type SensitiveGetResult } from './cacheSensitiveOps';

export {
    getCachedUserId,
    setCachedUserId,
    getCachedApiUserMeta,
    setCachedApiUser,
    type CachedApiUserMeta
} from './cacheTypedWrappers';

export {
    statsRevisionKey,
    bumpStatsRevision,
    getStatsRevision,
    invalidateDashboardCache,
    invalidateDashboardAnalytics,
    revokeApiKeyGlobally,
    isApiKeyRevoked,
    clearApiKeyRevocation,
    invalidateApiKeyCache,
    invalidateApiKeyCacheByHash
} from './cacheServiceInvalidation';