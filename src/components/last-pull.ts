// Which card page was open last, so the shelf can put that card back in its
// pack when you return. It lives in memory only: a full page load starts
// with nothing, which keeps the server render and hydration in step.
let lastPull: string | undefined;

export const rememberPull = (imageId: string) => {
  lastPull = imageId;
};

export const isReturningFrom = (imageId: string) => lastPull === imageId;

export const forgetPull = () => {
  lastPull = undefined;
};
