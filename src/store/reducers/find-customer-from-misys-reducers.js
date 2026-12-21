import * as actions from "../action_types";

const initialState = {
  data: null,
  isLoading: null,
  isSuccess: null,
  isFail: null,
  message: null,
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case actions.FIND_CUSTOMER_FROM_MISYS_INIT:
      
      return { ...state, isLoading: true };
    case actions.FIND_CUSTOMER_FROM_MISYS_SUCCESS:
      // alert("shs")
      return {
        ...state,
        isLoading: false,
        data: action.response.responseResult,
        isSuccess: true,
        isFail: false,
        message:action.response.responseResult.recordMessage !== undefined
          ? action.response.responseResult.recordMessage
          : "",
      };
    case actions.FIND_CUSTOMER_FROM_MISYS_FAIL: {
      // the backend's error replies can carry no result object (null, "{}");
      // reading recordMessage from those threw, and the action's catch then
      // showed "Unable to connect to server"
      const result =
        action.response && typeof action.response.responseResult === "object"
          ? action.response.responseResult
          : null;
      return {
        ...state,
        data: result,
        isLoading: false,
        isSuccess: false,
        isFail: true,
        message:
          (result && result.recordMessage) ||
          (action.message !== undefined
            ? action.message
            : "Customer details could not be fetched, please contact support"),
      };
    }
   case actions.RESET_STATE:
      return {
        ...state,
        // isLoading: false,
        isSuccess: false,
        isFail: false,
        message:"",
      };
    default:
      return state;
  }
};

export default reducer;
