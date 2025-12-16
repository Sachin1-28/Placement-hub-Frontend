import { configureStore } from "@reduxjs/toolkit";

import userSignInReducer from "./slice/user/user";
import userAccessReducer from "./slice/addUser/adduser";
import moduleReducer from "./slice/module/module";
import educationInfoReducer from "./slice/educationInfo/educationInfo";
import institutionReducer from "./slice/institution/institution";
import roleReducer from "./slice/role/role";
import placementReducer from "./slice/placementRegistration/placementRegistration";
import drivesReducer from "./slice/drive/drive";

export const store = configureStore({
  reducer: {
    userSignIn: userSignInReducer,
    userAccess: userAccessReducer,
    modules: moduleReducer,
    educationInfo: educationInfoReducer,
    institutions: institutionReducer,
    roles: roleReducer,
    placement: placementReducer,
    drives:drivesReducer
  },
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
