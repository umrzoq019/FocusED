// Earlier public posts remain readable and editable. New legacy posts belong to a group.
export function canStartLegacyDiscussion(activeGroupId) {
    return typeof activeGroupId === 'string' && activeGroupId.trim().length > 0;
}
