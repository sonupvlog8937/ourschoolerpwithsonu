import { createActivitySlice } from "./activitySliceFactory";

const { reducer, actions, thunks, stateKey, itemKey } = createActivitySlice({
  name: "activityGatePass",
  basePath: "/api/school-activity/gate-pass",
  itemKey: "gatePasses",
  withBulkDelete: false,
});

export const fetchGatePasses = thunks.fetchItems;
export const createGatePass = thunks.createItem;
export const updateGatePass = thunks.updateItem;
/** approve / return / status — dispatch(gatePassAction({ id, action: "return" | "status", data })) */
export const gatePassAction = thunks.patchItem;
export const deleteGatePass = thunks.deleteItem;
export const { clearMessages } = actions;
export const selectGatePassState = (state) => state[stateKey];
export const selectGatePasses = (state) => state[stateKey][itemKey];

const activityGatePassReducer = reducer;
export default activityGatePassReducer;
