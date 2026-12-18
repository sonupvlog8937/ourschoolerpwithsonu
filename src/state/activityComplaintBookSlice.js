import { createActivitySlice } from "./activitySliceFactory";

const { reducer, actions, thunks, stateKey, itemKey } = createActivitySlice({
  name: "activityComplaintBook",
  basePath: "/api/school-activity/complaint-books",
  itemKey: "complaintBooks",
  withBulkDelete: true,
});

export const fetchComplaintBooks = thunks.fetchItems;
export const createComplaintBook = thunks.createItem;
export const updateComplaintBook = thunks.updateItem;
export const updateComplaintBookStatus = thunks.patchItem;
export const deleteComplaintBook = thunks.deleteItem;
export const deleteComplaintBooksBulk = thunks.deleteBulk;
export const { clearMessages } = actions;
export const selectComplaintBookState = (state) => state[stateKey];
export const selectComplaintBooks = (state) => state[stateKey][itemKey];

const activityComplaintBookReducer = reducer;
export default activityComplaintBookReducer;
