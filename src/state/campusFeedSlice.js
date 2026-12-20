import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = () => {
  const token = localStorage.getItem("token");
  return { headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } };
};

export const fetchCampusFeed = createAsyncThunk("campusFeed/fetch", async (options = {}, { rejectWithValue }) => {
  try {
    const params = new URLSearchParams();
    ["page", "limit", "authorId", "postType"].forEach((key) => {
      if (options[key] !== undefined && options[key] !== "") params.set(key, String(options[key]));
    });
    if (options.myPosts) params.set("myPosts", "true");
    const queryString = params.toString();
    return (await axios.get(`${baseUrl}/campus-feed${queryString ? `?${queryString}` : ""}`, config())).data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Unable to load campus feed");
  }
});
export const publishCampusPost = createAsyncThunk("campusFeed/publish", async (payload, { rejectWithValue }) => {
  try { return (await axios.post(`${baseUrl}/campus-feed/posts`, payload, config())).data.data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to publish post"); }
});
export const toggleCampusLike = createAsyncThunk("campusFeed/like", async (id, { rejectWithValue }) => {
  try { return { id, ...(await axios.post(`${baseUrl}/campus-feed/posts/${id}/like`, {}, config())).data.data }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to update like"); }
});
export const addCampusComment = createAsyncThunk("campusFeed/comment", async ({ id, text }, { rejectWithValue }) => {
  try { return { id, comment: (await axios.post(`${baseUrl}/campus-feed/posts/${id}/comments`, { text }, config())).data.data }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to add comment"); }
});
export const updateCampusPost = createAsyncThunk("campusFeed/update", async ({ id, data }, { rejectWithValue }) => {
  try { return (await axios.put(`${baseUrl}/campus-feed/posts/${id}`, data, config())).data.data; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to update post"); }
});
export const toggleCampusPin = createAsyncThunk("campusFeed/pin", async (id, { rejectWithValue }) => {
  try { return { id, ...(await axios.patch(`${baseUrl}/campus-feed/posts/${id}/pin`, {}, config())).data.data }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to pin post"); }
});
export const deleteCampusComment = createAsyncThunk("campusFeed/deleteComment", async ({ id, commentId }, { rejectWithValue }) => {
  try { await axios.delete(`${baseUrl}/campus-feed/posts/${id}/comments/${commentId}`, config()); return { id, commentId }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to delete comment"); }
});
export const voteCampusPoll = createAsyncThunk("campusFeed/vote", async ({ id, optionIndex }, { rejectWithValue }) => {
  try { return { id, poll: (await axios.post(`${baseUrl}/campus-feed/posts/${id}/vote`, { optionIndex }, config())).data.data }; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to vote"); }
});
export const removeCampusPost = createAsyncThunk("campusFeed/remove", async (id, { rejectWithValue }) => {
  try { await axios.delete(`${baseUrl}/campus-feed/posts/${id}`, config()); return id; }
  catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to remove post"); }
});

const slice = createSlice({
  name: "campusFeed",
  initialState: { posts: [], trending: [], contributors: [], people: [], upcomingEvents: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 }, loading: false, saving: false, error: null, success: null, currentRequestId: null },
  reducers: { clearCampusFeedNotice: (state) => { state.error = null; state.success = null; } },
  extraReducers: (builder) => {
    builder.addCase(fetchCampusFeed.pending, (state, action) => { state.loading = true; state.error = null; state.currentRequestId = action.meta.requestId; })
      .addCase(fetchCampusFeed.fulfilled, (state, action) => { if (state.currentRequestId !== action.meta.requestId) return; state.loading = false; state.currentRequestId = null; Object.assign(state, action.payload); })
      .addCase(fetchCampusFeed.rejected, (state, action) => { if (state.currentRequestId !== action.meta.requestId) return; state.loading = false; state.currentRequestId = null; state.error = action.payload; })
      .addCase(publishCampusPost.pending, (state) => { state.saving = true; state.error = null; })
      .addCase(publishCampusPost.fulfilled, (state, action) => {
        state.saving = false;
        state.posts.unshift(action.payload);
        if (state.pagination?.limit && state.posts.length > state.pagination.limit) state.posts.pop();
        if (state.pagination) {
          state.pagination.total += 1;
          state.pagination.totalPages = Math.ceil(state.pagination.total / state.pagination.limit);
        }
        state.success = "Post published";
      })
      .addCase(publishCampusPost.rejected, (state, action) => { state.saving = false; state.error = action.payload; })
      .addCase(toggleCampusLike.fulfilled, (state, action) => { const post = state.posts.find((item) => item._id === action.payload.id); if (post) { post.viewerLiked = action.payload.liked; post.likeCount = action.payload.likes; } })
      .addCase(addCampusComment.fulfilled, (state, action) => { const post = state.posts.find((item) => item._id === action.payload.id); if (post) post.comments.push(action.payload.comment); })
      .addCase(removeCampusPost.fulfilled, (state, action) => {
        state.posts = state.posts.filter((item) => item._id !== action.payload);
        if (state.pagination) {
          state.pagination.total = Math.max(state.pagination.total - 1, 0);
          state.pagination.totalPages = Math.ceil(state.pagination.total / state.pagination.limit);
        }
        state.success = "Post removed";
      })
      .addCase(removeCampusPost.rejected, (state, action) => { state.error = action.payload; })
      .addCase(updateCampusPost.fulfilled, (state, action) => { const i = state.posts.findIndex((item) => item._id === action.payload._id); if (i >= 0) state.posts[i] = action.payload; state.success = "Post updated"; })
      .addCase(updateCampusPost.rejected, (state, action) => { state.error = action.payload; })
      .addCase(toggleCampusPin.fulfilled, (state, action) => { const post = state.posts.find((item) => item._id === action.payload.id); if (post) post.isPinned = action.payload.isPinned; })
      .addCase(toggleCampusPin.rejected, (state, action) => { state.error = action.payload; })
      .addCase(deleteCampusComment.fulfilled, (state, action) => { const post = state.posts.find((item) => item._id === action.payload.id); if (post) post.comments = post.comments.filter((c) => c._id !== action.payload.commentId); })
      .addCase(voteCampusPoll.fulfilled, (state, action) => { const post = state.posts.find((item) => item._id === action.payload.id); if (post) post.poll = action.payload.poll; })
      .addCase(voteCampusPoll.rejected, (state, action) => { state.error = action.payload; })
  },
});

export const { clearCampusFeedNotice } = slice.actions;
export default slice.reducer;