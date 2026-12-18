import { createActivitySlice } from "./activitySliceFactory";

const { reducer, actions, thunks, stateKey, itemKey } = createActivitySlice({
  name: "activityAchievement",
  basePath: "/api/school-activity/achievements",
  itemKey: "achievements",
  withBulkDelete: false,
});

// NOTE: create/update accept JSON or FormData (certificateImage + photo files).
export const fetchAchievements = thunks.fetchItems;
export const createAchievement = thunks.createItem;
export const updateAchievement = thunks.updateItem;
export const updateAchievementStatus = thunks.patchItem;
export const deleteAchievement = thunks.deleteItem;
export const { clearMessages } = actions;
export const selectAchievementState = (state) => state[stateKey];
export const selectAchievements = (state) => state[stateKey][itemKey];

const activityAchievementReducer = reducer;
export default activityAchievementReducer;
