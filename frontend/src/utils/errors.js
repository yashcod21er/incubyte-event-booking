const UNREACHABLE = "We can’t reach the server. Check your connection and try again.";
const SERVER_FAULT = "Something went wrong on our side. Please try again in a moment.";

/** Turns an Axios error into a sentence that can be shown to the user. */
export const getErrorMessage = (error) => {
  if (!error.response) {
    return UNREACHABLE;
  }

  if (error.response.status >= 500) {
    return SERVER_FAULT;
  }

  return error.response.data?.message ?? SERVER_FAULT;
};
