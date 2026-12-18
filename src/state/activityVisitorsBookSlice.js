import { createActivitySlice } from "./activitySliceFactory";

const { reducer, actions, thunks, stateKey, itemKey } = createActivitySlice({
  name: "activityVisitorsBook",
  basePath: "/api/school-activity/visitors-book",
  itemKey: "visitors",
  withBulkDelete: false,
});

export const fetchVisitorsBook = thunks.fetchItems;
export const createVisitorEntry = thunks.createItem;
export const updateVisitorEntry = thunks.updateItem;
/** checkout → dispatch(visitorCheckout({ id, data: { outTime, note } })) — PATCH /visitors-book/:id/checkout */
export const visitorCheckout = thunks.patchItem;
export const deleteVisitorEntry = thunks.deleteItem;
export const { clearMessages } = actions;
export const selectVisitorsBookState = (state) => state[stateKey];
export const selectVisitorsBook = (state) => state[stateKey][itemKey];

const activityVisitorsBookReducer = reducer;
export default activityVisitorsBookReducer;
