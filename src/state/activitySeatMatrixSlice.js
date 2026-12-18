import { createActivitySlice } from "./activitySliceFactory";

const { reducer, actions, thunks, stateKey, itemKey } = createActivitySlice({
  name: "activitySeatMatrix",
  basePath: "/api/school-activity/seat-matrix",
  itemKey: "seatMatrixRows",
  withBulkDelete: false,
  withBulkSave: true, // PUT /seat-matrix/bulk { session, rows }
});

export const fetchSeatMatrix = thunks.fetchItems;
export const createSeatMatrixRow = thunks.createItem;
export const updateSeatMatrixRow = thunks.updateItem;
export const deleteSeatMatrixRow = thunks.deleteItem;
export const saveSeatMatrixBulk = thunks.saveBulk;
export const { clearMessages } = actions;
export const selectSeatMatrixState = (state) => state[stateKey];
export const selectSeatMatrixRows = (state) => state[stateKey][itemKey];

const activitySeatMatrixReducer = reducer;
export default activitySeatMatrixReducer;
