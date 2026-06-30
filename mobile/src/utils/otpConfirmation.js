// Firebase's confirmation object contains internal functions/class instances and
// can't be serialized into React Navigation route params (triggers a dev warning
// and would break state persistence). Hold it outside navigation state instead.
let confirmation = null;

export const setConfirmation = (c) => { confirmation = c; };
export const getConfirmation = () => confirmation;
export const clearConfirmation = () => { confirmation = null; };
