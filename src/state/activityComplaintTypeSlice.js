import { createActivitySlice } from "./activitySliceFactory";

const { reducer, actions, thunks, stateKey, itemKey } = createActivitySlice({
  name: "activityComplaintType",
  basePath: "/api/school-activity/complaint-types",
  itemKey: "complaintTypes",
  withBulkDelete: false,
});

export const fetchComplaintTypes = thunks.fetchItems;
export const createComplaintType = thunks.createItem;
export const updateComplaintType = thunks.updateItem;
export const updateComplaintTypeStatus = thunks.patchItem;
export const deleteComplaintType = thunks.deleteItem;
export const { clearMessages } = actions;
export const selectComplaintTypeState = (state) => state[stateKey];
export const selectComplaintTypes = (state) => state[stateKey][itemKey];

const activityComplaintTypeReducer = reducer;
export default activityComplaintTypeReducer;
