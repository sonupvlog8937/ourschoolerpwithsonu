import { createActivitySlice } from "./activitySliceFactory";

const { reducer, actions, thunks, stateKey, itemKey } = createActivitySlice({
  name: "activityPostal",
  basePath: "/api/school-activity/postal",
  itemKey: "postalRecords",
  withBulkDelete: false,
});

export const fetchPostalRecords = thunks.fetchItems;
export const createPostalRecord = thunks.createItem;
export const updatePostalRecord = thunks.updateItem;
export const deletePostalRecord = thunks.deleteItem;
export const { clearMessages } = actions;
export const selectPostalState = (state) => state[stateKey];
export const selectPostalRecords = (state) => state[stateKey][itemKey];

const activityPostalReducer = reducer;
export default activityPostalReducer;
