import { createActivitySlice } from "./activitySliceFactory";

const { reducer, actions, thunks, stateKey, itemKey } = createActivitySlice({
  name: "activityVisitorPurpose",
  basePath: "/api/school-activity/visitor-purposes",
  itemKey: "visitorPurposes",
  withBulkDelete: false,
});

export const fetchVisitorPurposes = thunks.fetchItems;
export const createVisitorPurpose = thunks.createItem;
export const updateVisitorPurpose = thunks.updateItem;
export const updateVisitorPurposeStatus = thunks.patchItem;
export const deleteVisitorPurpose = thunks.deleteItem;
export const { clearMessages } = actions;
export const selectVisitorPurposeState = (state) => state[stateKey];
export const selectVisitorPurposes = (state) => state[stateKey][itemKey];

const activityVisitorPurposeReducer = reducer;
export default activityVisitorPurposeReducer;
