import { configureStore } from "@reduxjs/toolkit";
import authreducer from "../../Feature/Auth/AuthSlice"
// import eventSlice from "../../Feature/Evenets/EventSlice"
export const store = configureStore({
    reducer:{
        auth : authreducer,
        // events : eventSlice
    }
})