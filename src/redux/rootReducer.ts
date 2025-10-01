import { combineReducers } from "redux";
// import userReducer from "./user/userReducer";
import appReducer from "./app/appReducer";
import handlerReducer from "./handler/handlerReducer";
import cartReducer from './slices/Cart/CartSlice';
import locksmithReducer from './slices/Locksmith/locksmithSlice';
const rootReducer: any = combineReducers({
    // Add your reducers here
    appState: appReducer,
    handlerState: handlerReducer,
    cartState: cartReducer,
    locksmithState: locksmithReducer
});

export default rootReducer;

