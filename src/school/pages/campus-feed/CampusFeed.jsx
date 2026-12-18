import React, { useContext, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert, Avatar, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, IconButton,
  Skeleton, Snackbar, Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import { alpha, darken } from "@mui/material/styles";
import {
  Add, CalendarMonth, Campaign, DeleteOutline, EditOutlined, Event as EventIcon, FavoriteBorder, Favorite, Forum, Image as ImageIcon,
  LocalFireDepartment, MessageOutlined, PeopleOutline, PersonOutline, PushPin, Refresh, Send, HowToVote,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { addCampusComment, clearCampusFeedNotice, deleteCampusComment, fetchCampusFeed, publishCampusPost, removeCampusPost, toggleCampusLike, toggleCampusPin, updateCampusPost } from "../../../state/campusFeedSlice";
import { AuthContext } from "../../../context/AuthContext";
import { fetchUpcomingEvents } from "../../../state/eventSlice";
import {
  avatarBg, avatarColor, CampusShell, ConfirmDialog, EmptyState, FilterPills, ink, lineColor, muted, PageHeader,
  enter, relativeTime, SectionCard, StatTile, tileGradients,
} from "./campusTheme";

const typeColors = { general: "#0d9488", event: "#4f46e5", announcement: "#d97706", poll: "#db2777" };
const typeColor = (type) => typeColors[type] || "#64748b";
const typeIcon = (type) => {
  switch (type) {
    case "event": return <EventIcon />;
    case "announcement": return <Campaign />;
    case "poll": return <HowToVote />;
    case "general": return <Forum />;
    default: return null;
  }
};
const tagColors = ["#6366f1", "#0ea5e9", "#14b8a6", "#f59e0b", "#ec4899", "#22c55e"];
const initials = (name = "Student") => name.split(" ").filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase() || "S";
const cap = (text = "") => text.charAt(0).toUpperCase() + text.slice(1);

const EmptyPanel = ({ children }) => <Typography sx={{ color: "#98a2b3", fontSize: 12.5, p: 1.5, textAlign: "center" }}>{children}</Typography>;
EmptyPanel.propTypes = { children: PropTypes.node.isRequired };

/* ---------- Post ---------- */
const PostCard = ({ post, onLike, onDelete, onComment, onEdit, onPin, onDeleteComment, onVote, canModerate, currentUserId, index = 0 }) => {
  const [text, setText] = useState("");
  const [expanded, setExpanded] = useState(false);
  const pc = typeColor(post.postType);
  const liked = Boolean(post.likes?.length);
  const comments = post.comments || [];
  const visibleComments = expanded ? comments : comments.slice(-2);
  const hiddenCount = comments.length - visibleComments.length;

  const send = () => {
    if (!text.trim()) return;
    onComment(post._id, text.trim());
    setText("");
    setExpanded(true);
  };

  return (
    <Card sx={{ position: "relative", overflow: "hidden", ...enter(index), transition: "border-color .35s, box-shadow .4s cubic-bezier(.16,1,.3,1), transform .4s cubic-bezier(.16,1,.3,1)", "&:hover": { borderColor: alpha(pc, 0.45), boxShadow: `0 14px 28px -16px ${alpha(pc, 0.55)}`, transform: "translateY(-2px)" }, "&:hover .cp-delete": { opacity: 1 } }}>
      {post.postType !== "general" && <Box sx={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, bgcolor: pc }} />}
      <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
          <Stack direction="row" gap={1.2} sx={{ minWidth: 0 }}>
            <Avatar sx={{ width: 36, height: 36, fontSize: 12.5, fontWeight: 700, background: avatarBg(post.authorName) }}>{initials(post.authorName)}</Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                <Typography sx={{ fontWeight: 700, fontSize: 13.5, color: ink }} noWrap>{post.authorName}</Typography>
                {post.postType !== "general" && (
                  <Chip size="small" icon={typeIcon(post.postType)} label={cap(post.postType)} sx={{ bgcolor: alpha(pc, 0.1), color: darken(pc, 0.2), border: `1px solid ${alpha(pc, 0.28)}`, height: 20, fontSize: 10.5, "& .MuiChip-icon": { color: "inherit", fontSize: 13 } }} />
                )}
              </Stack>
              <Tooltip title={post.createdAt ? new Date(post.createdAt).toLocaleString() : ""} placement="bottom-start">
                <Typography sx={{ fontSize: 12, color: muted, width: "fit-content" }}>{[post.authorRole && cap(post.authorRole), relativeTime(post.createdAt)].filter(Boolean).join(" • ")}</Typography>
              </Tooltip>
            </Box>
          </Stack>
          <Stack direction="row" spacing={0.2} alignItems="center">
            {post.isPinned && <PushPin sx={{ fontSize: 14, color: "#d97706", transform: "rotate(45deg)" }} />}
            {String(post.authorId) === String(currentUserId) && onEdit && (
              <Tooltip title="Edit post">
                <IconButton size="small" aria-label="Edit post" onClick={() => onEdit(post)} sx={{ color: "#64748b", "&:hover": { color: "#4f46e5", bgcolor: alpha("#4f46e5", 0.08) } }}>
                  <EditOutlined fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            {canModerate && onPin && (
              <Tooltip title={post.isPinned ? "Unpin post" : "Pin post"}>
                <IconButton size="small" aria-label="Pin post" onClick={() => onPin(post)} sx={{ color: post.isPinned ? "#d97706" : "#64748b", "&:hover": { color: "#d97706", bgcolor: alpha("#d97706", 0.08) } }}>
                  <PushPin fontSize="small" sx={{ transform: post.isPinned ? "rotate(45deg)" : "none" }} />
                </IconButton>
              </Tooltip>
            )}
            {(String(post.authorId) === String(currentUserId) || canModerate) && (
              <Tooltip title="Delete post">
                <IconButton className="cp-delete" size="small" aria-label="Delete post" onClick={() => onDelete(post)} sx={{ color: "#98a2b3", opacity: { xs: 1, md: 0 }, transition: "opacity .2s, color .2s", "&:hover": { color: "#dc2626", bgcolor: alpha("#dc2626", 0.08) } }}>
                  <DeleteOutline fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        </Stack>

        <Typography sx={{ mt: 1.25, whiteSpace: "pre-wrap", wordBreak: "break-word", fontSize: 13.5, lineHeight: 1.6, color: "#334155" }}>{post.content}</Typography>

        {post.postType === "poll" && post.poll && (() => {
          const totalVotes = (post.poll.options || []).reduce((s, o) => s + (o.votes?.length || 0), 0);
          const myVotes = new Set((post.poll.options || []).flatMap((o) => (o.votes || []).map(String)).filter((v) => v === String(currentUserId)));
          const ended = post.poll.endsAt && new Date(post.poll.endsAt) < new Date();
          return (
            <Box sx={{ mt: 1.5, p: 1.25, borderRadius: "8px", border: `1px solid ${alpha("#db2777", 0.25)}`, bgcolor: alpha("#db2777", 0.03) }}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#db2777", textTransform: "uppercase", letterSpacing: 0.4, mb: 0.8 }}>{post.poll.question || "Poll"}</Typography>
              <Stack spacing={0.7}>
                {(post.poll.options || []).map((opt, oi) => {
                  const votes = opt.votes?.length || 0;
                  const pct = totalVotes ? Math.round((votes / totalVotes) * 100) : 0;
                  const mine = opt.votes?.some((v) => String(v) === String(currentUserId));
                  return (
                    <Box key={oi} onClick={() => !ended && onVote && onVote(post._id, oi)}
                      sx={{ position: "relative", overflow: "hidden", borderRadius: "6px", border: `1px solid ${mine ? "#db2777" : lineColor}`, cursor: ended ? "default" : "pointer", transition: "all .2s", "&:hover": ended ? {} : { borderColor: "#db2777", boxShadow: `0 2px 8px ${alpha("#db2777", 0.15)}` } }}>
                      <Box sx={{ position: "absolute", inset: 0, width: `${pct}%`, bgcolor: alpha("#db2777", 0.1), transition: "width .5s" }} />
                      <Stack direction="row" alignItems="center" spacing={1} sx={{ position: "relative", px: 1.2, py: 0.8 }}>
                        <Typography sx={{ flex: 1, fontSize: 12.5, fontWeight: mine ? 700 : 500, color: ink }}>{opt.text}</Typography>
                        <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#db2777" }}>{pct}%</Typography>
                        <Typography sx={{ fontSize: 10.5, color: muted }}>{votes}</Typography>
                      </Stack>
                    </Box>
                  );
                })}
              </Stack>
              <Typography sx={{ fontSize: 10.5, color: muted, mt: 0.8 }}>{totalVotes} vote{totalVotes === 1 ? "" : "s"}{ended ? " · Poll ended" : post.poll.allowMultiple ? " · Multiple choice" : " · Single choice"}</Typography>
            </Box>
          );
        })()}

        {post.media?.length > 0 && (
          <Box sx={{ mt: 1.5, display: "grid", gridTemplateColumns: post.media.length === 1 ? "1fr" : "repeat(2, 1fr)", gap: 1 }}>
            {post.media.map((item, idx) => (
              <Box key={idx} component="img" src={item.url} alt={item.caption || "Post attachment"} loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} sx={{ width: "100%", maxHeight: 300, objectFit: "cover", borderRadius: "6px", border: `1px solid ${lineColor}` }} />
            ))}
          </Box>
        )}

        {post.eventRef && (
          <Stack direction="row" alignItems="center" gap={1.5} sx={{ mt: 1.5, p: 1, borderRadius: "6px", border: `1px solid ${alpha("#4f46e5", 0.22)}`, bgcolor: alpha("#4f46e5", 0.04) }}>
            <Box sx={{ width: 32, height: 32, flexShrink: 0, display: "grid", placeItems: "center", borderRadius: "6px", color: "#fff", background: "linear-gradient(135deg,#6366f1,#4338ca)" }}><EventIcon sx={{ fontSize: 18 }} /></Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography noWrap sx={{ fontWeight: 700, fontSize: 13, color: ink }}>{post.eventRef.title}</Typography>
              <Typography noWrap sx={{ fontSize: 12, color: muted }}>{[post.eventRef.date && new Date(post.eventRef.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }), post.eventRef.location].filter(Boolean).join(" • ")}</Typography>
            </Box>
            <Button component={Link} to="/school/events" size="small" variant="outlined" sx={{ py: 0.5 }}>View</Button>
          </Stack>
        )}

        <Stack direction="row" gap={0.5} alignItems="center" sx={{ mt: 1.5, pt: 1, borderTop: `1px solid ${lineColor}` }}>
          <Button size="small" aria-pressed={liked} startIcon={liked ? <Favorite sx={{ fontSize: 16 }} /> : <FavoriteBorder sx={{ fontSize: 16 }} />} onClick={() => onLike(post._id)} sx={{ color: liked ? "#db2777" : "#667085", bgcolor: liked ? alpha("#db2777", 0.08) : "transparent", "&:hover": { bgcolor: alpha("#db2777", 0.1), color: "#db2777" }, fontSize: 12.5, py: 0.4 }}>
            {post.likes?.length || 0} {(post.likes?.length || 0) === 1 ? "like" : "likes"}
          </Button>
          <Button size="small" startIcon={<MessageOutlined sx={{ fontSize: 16 }} />} onClick={() => setExpanded((v) => !v)} sx={{ color: "#0284c7", "&:hover": { bgcolor: alpha("#0284c7", 0.08) }, fontSize: 12.5, py: 0.4 }}>
            {comments.length} {comments.length === 1 ? "comment" : "comments"}
          </Button>
        </Stack>

        {comments.length > 0 && (
          <Stack spacing={0.8} sx={{ mt: 1, maxHeight: expanded ? 280 : "none", overflowY: expanded ? "auto" : "visible", pr: expanded ? 0.5 : 0 }}>
            {hiddenCount > 0 && (
              <Button size="small" onClick={() => setExpanded(true)} sx={{ alignSelf: "flex-start", px: 0.5, fontSize: 11.5 }}>View {hiddenCount} earlier {hiddenCount === 1 ? "comment" : "comments"}</Button>
            )}
            {visibleComments.map((item, i) => (
              <Stack key={item._id || i} direction="row" gap={1} alignItems="flex-start">
                <Avatar sx={{ width: 24, height: 24, fontSize: 10, fontWeight: 700, background: avatarBg(item.authorName), mt: 0.25 }}>{initials(item.authorName)}</Avatar>
                <Box sx={{ py: 0.6, px: 1.2, borderRadius: "6px", bgcolor: "#f1f5f9", borderLeft: `2px solid ${avatarColor(item.authorName)}`, minWidth: 0, flex: 1 }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 700, color: ink }}>{item.authorName}</Typography>
                  <Typography sx={{ fontSize: 12.5, color: "#334155", wordBreak: "break-word" }}>{item.text}</Typography>
                </Box>
                {item._id && onDeleteComment && (String(item.authorId) === String(currentUserId) || String(post.authorId) === String(currentUserId) || canModerate) && (
                  <Tooltip title="Delete comment">
                    <IconButton size="small" aria-label="Delete comment" onClick={() => onDeleteComment(post._id, item._id)} sx={{ color: "#98a2b3", "&:hover": { color: "#dc2626" } }}>
                      <DeleteOutline sx={{ fontSize: 14 }} />
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>
            ))}
          </Stack>
        )}

        <Stack direction="row" gap={1} sx={{ mt: 1.25 }}>
          <TextField fullWidth placeholder="Write a comment…" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} inputProps={{ "aria-label": "Write a comment", maxLength: 300 }} />
          <Tooltip title="Send comment">
            <span>
              <IconButton color="primary" aria-label="Send comment" disabled={!text.trim()} onClick={send} sx={{ bgcolor: alpha("#4f46e5", 0.08), "&:hover": { bgcolor: alpha("#4f46e5", 0.16) }, borderRadius: 1.5 }}>
                <Send fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </CardContent>
    </Card>
  );
};

PostCard.propTypes = { post: PropTypes.object.isRequired, onLike: PropTypes.func.isRequired, onDelete: PropTypes.func.isRequired, onComment: PropTypes.func.isRequired, onEdit: PropTypes.func, onPin: PropTypes.func, onDeleteComment: PropTypes.func, onVote: PropTypes.func, canModerate: PropTypes.bool, currentUserId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]), index: PropTypes.number };

/* ---------- Page ---------- */
export default function CampusFeed() {
  const dispatch = useDispatch();
  const { posts = [], trending = [], contributors = [], upcomingEvents = [], loading, saving, error, success } = useSelector((state) => state.campusFeed);
  const composerRef = useRef(null);
  const [content, setContent] = useState("");
  const [postType, setPostType] = useState("general");
  const [imageUrl, setImageUrl] = useState("");
  const [imageDraft, setImageDraft] = useState("");
  const [imageDialog, setImageDialog] = useState(false);
  const [imageBroken, setImageBroken] = useState(false);
  const [filterType, setFilterType] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const { user } = useContext(AuthContext) || {};
  const currentUserId = user?.id || user?._id || user?.userId;
  const canModerate = ["SCHOOL", "VICEADMIN", "VICE_ADMIN", "ADMIN"].includes(user?.role);

  useEffect(() => {
    dispatch(fetchCampusFeed());
    dispatch(fetchUpcomingEvents(5));
  }, [dispatch]);

  const publish = () => {
    if (!content.trim() || saving) return;
    const payload = { content: content.trim(), postType, media: imageUrl ? [{ type: "image", url: imageUrl, caption: "" }] : [] };
    if (postType === "poll") {
      const opts = pollOptions.map((o) => o.trim()).filter(Boolean);
      if (opts.length < 2) return;
      payload.poll = { question: content.trim(), options: opts.map((text) => ({ text })) };
    }
    dispatch(publishCampusPost(payload));
    setContent(""); setImageUrl(""); setPostType("general"); setPollOptions(["", ""]);
  };

  const handleComment = (id, text) => dispatch(addCampusComment({ id, text }));
  const handleDeleteComment = (postId, commentId) => dispatch(deleteCampusComment({ id: postId, commentId }));
  const handlePin = (post) => dispatch(toggleCampusPin(post._id));
  const openEdit = (post) => { setEditingPost(post); setEditContent(post.content || ""); };
  const saveEdit = () => {
    if (!editingPost || !editContent.trim()) return;
    dispatch(updateCampusPost({ id: editingPost._id, data: { content: editContent.trim() } }));
    setEditingPost(null);
  };
  const openImageDialog = () => { setImageDraft(imageUrl); setImageBroken(false); setImageDialog(true); };
  const applyImage = () => { setImageUrl(imageDraft.trim()); setImageDialog(false); };
  const confirmDelete = () => { if (deleteTarget) dispatch(removeCampusPost(deleteTarget._id)); setDeleteTarget(null); };

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (ev) => setImageUrl(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const countOf = (type) => (type === "all" ? posts.length : posts.filter((p) => p.postType === type).length);
  const filteredPosts = filterType === "all" ? posts : posts.filter((p) => p.postType === filterType);
  const totalLikes = posts.reduce((sum, post) => sum + (post.likes?.length || 0), 0);
  const totalComments = posts.reduce((sum, post) => sum + (post.comments?.length || 0), 0);

  const filterOptions = [
    { value: "all", label: "All", count: countOf("all"), color: "#4f46e5" },
    { value: "general", label: "General", count: countOf("general"), color: typeColors.general, icon: typeIcon("general") },
    { value: "event", label: "Events", count: countOf("event"), color: typeColors.event, icon: typeIcon("event") },
    { value: "announcement", label: "Announcements", count: countOf("announcement"), color: typeColors.announcement, icon: typeIcon("announcement") },
    { value: "poll", label: "Polls", count: countOf("poll"), color: typeColors.poll, icon: typeIcon("poll") },
  ];
  const typeOptions = ["general", "event", "announcement", "poll"].map((t) => ({ value: t, label: cap(t), color: typeColor(t) }));

  return (
    <CampusShell accent="#4f46e5">
      <Box sx={{ maxWidth: 1260, mx: "auto" }}>
        <PageHeader
          title="Campus feed"
          subtitle="Share updates, events and announcements with your campus."
          actions={(
            <>
              <Button variant="outlined" startIcon={<Refresh />} onClick={() => dispatch(fetchCampusFeed())} disabled={loading}>Refresh</Button>
              <Button variant="contained" startIcon={<Add />} onClick={() => composerRef.current?.focus()}>New post</Button>
            </>
          )}
        />

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }, gap: 2, mb: 2.5 }}>
          <StatTile label="Posts" value={posts.length} gradient={tileGradients.blue} icon={Forum} delay={0} />
          <StatTile label="Likes" value={totalLikes} gradient={tileGradients.purple} icon={Favorite} delay={60} />
          <StatTile label="Comments" value={totalComments} gradient={tileGradients.green} icon={MessageOutlined} delay={120} />
          <StatTile label="Upcoming events" value={upcomingEvents.length} gradient={tileGradients.orange} icon={CalendarMonth} delay={180} />
        </Box>

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) 320px" }, gap: 2, alignItems: "start" }}>
          {/* Feed column */}
          <Box>
            {/* Composer */}
            <Card sx={{ mb: 2 }}>
              <Box onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={handleDrop}
                sx={{ p: 1.5, border: `2px dashed ${dragOver ? "#4f46e5" : "transparent"}`, borderRadius: 1.5, transition: "border-color .2s, background-color .2s", bgcolor: dragOver ? alpha("#4f46e5", 0.04) : "transparent" }}>
                <Stack direction="row" gap={1.5} alignItems="flex-start">
                  <Avatar sx={{ width: 36, height: 36, fontSize: 12.5, fontWeight: 700, background: avatarBg("Student") }}>S</Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <TextField fullWidth multiline minRows={2} maxRows={5} placeholder="Share something with your campus… (drag an image to attach)" value={content} inputRef={composerRef} onChange={(e) => setContent(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) publish(); }} inputProps={{ "aria-label": "Write a post", maxLength: 1000 }} sx={{ "& .MuiOutlinedInput-root": { bgcolor: "#f8fafc" } }} />
                    <Stack direction="row" justifyContent="flex-end" sx={{ mt: 0.5 }}>
                      <Typography sx={{ fontSize: 10.5, color: content.length > 900 ? "#dc2626" : "#94a3b8", fontVariantNumeric: "tabular-nums" }}>{content.length}/1000</Typography>
                    </Stack>

                    {imageUrl && (
                      <Box sx={{ position: "relative", display: "inline-block", mt: 1.25 }}>
                        <Box component="img" src={imageUrl} alt="Selected attachment" sx={{ display: "block", maxWidth: 200, maxHeight: 140, borderRadius: "6px", objectFit: "cover", border: `1px solid ${lineColor}`, bgcolor: "#f8fafc" }} />
                        <IconButton size="small" aria-label="Remove image" onClick={() => setImageUrl("")} sx={{ position: "absolute", top: 4, right: 4, bgcolor: "rgba(15,23,42,.7)", "&:hover": { bgcolor: "rgba(15,23,42,.9)" }, borderRadius: 1 }}>
                          <DeleteOutline sx={{ fontSize: 14, color: "#fff" }} />
                        </IconButton>
                      </Box>
                    )}

                    {postType === "poll" && (
                      <Stack spacing={0.8} sx={{ mt: 1.25 }}>
                        <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#db2777", textTransform: "uppercase" }}>Poll options (min 2)</Typography>
                        {pollOptions.map((opt, i) => (
                          <TextField key={i} size="small" fullWidth placeholder={`Option ${i + 1}`} value={opt} inputProps={{ maxLength: 120 }}
                            onChange={(e) => setPollOptions((prev) => prev.map((o, j) => (j === i ? e.target.value : o)))} />
                        ))}
                        <Stack direction="row" spacing={1}>
                          {pollOptions.length < 6 && <Button size="small" variant="text" onClick={() => setPollOptions((p) => [...p, ""])}>+ Add option</Button>}
                          {pollOptions.length > 2 && <Button size="small" variant="text" color="error" onClick={() => setPollOptions((p) => p.slice(0, -1))}>Remove</Button>}
                        </Stack>
                      </Stack>
                    )}

                    <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ mt: 1.25 }}>
                      <Stack direction="row" gap={0.75} alignItems="center" flexWrap="wrap">
                        <Button size="small" variant="outlined" startIcon={<ImageIcon sx={{ fontSize: 16 }} />} onClick={openImageDialog}>{imageUrl ? "Change photo" : "Photo"}</Button>
                        <FilterPills ariaLabel="Post type" options={typeOptions} value={postType} onChange={setPostType} />
                      </Stack>
                      <Stack direction="row" gap={1.25} alignItems="center">
                        <Typography sx={{ display: { xs: "none", sm: "block" }, fontSize: 11, color: "#94a3b8" }}>Ctrl + Enter to post</Typography>
                        <Button variant="contained" size="small" startIcon={<Send sx={{ fontSize: 15 }} />} disabled={saving || !content.trim()} onClick={publish}>Post</Button>
                      </Stack>
                    </Stack>
                  </Box>
                </Stack>
              </Box>
            </Card>

            <Box sx={{ mb: 2 }}><FilterPills ariaLabel="Filter posts" options={filterOptions} value={filterType} onChange={setFilterType} /></Box>

            {/* Posts */}
            {loading && posts.length === 0 ? (
              <Stack gap={2}>
                {[0, 1, 2].map((i) => (
                  <Card key={i} sx={{ p: 2, opacity: 1 - i * 0.2 }}>
                    <Stack direction="row" gap={1.2} sx={{ mb: 1.5 }}><Skeleton variant="circular" width={36} height={36} /><Box sx={{ flex: 1 }}><Skeleton variant="text" width="30%" /><Skeleton variant="text" width="18%" /></Box></Stack>
                    <Skeleton variant="text" /><Skeleton variant="text" width="85%" /><Skeleton variant="rounded" height={100} sx={{ mt: 1.25 }} />
                  </Card>
                ))}
              </Stack>
            ) : filteredPosts.length === 0 ? (
              <EmptyState icon={<Forum sx={{ fontSize: 28 }} />} title={filterType === "all" ? "No posts yet" : `No ${filterType === "event" ? "event" : filterType} posts yet`} description={filterType === "all" ? "Start the conversation: share a photo, an update or an announcement." : "Switch the filter to see everything, or post one yourself."} action={filterType === "all" ? <Button variant="contained" startIcon={<Add />} onClick={() => composerRef.current?.focus()}>Write the first post</Button> : <Button variant="outlined" onClick={() => setFilterType("all")}>Show all posts</Button>} />
            ) : (
              <Stack gap={2}>{filteredPosts.map((post, i) => <PostCard key={post._id} index={i} post={post} onLike={(id) => dispatch(toggleCampusLike(id))} onDelete={setDeleteTarget} onComment={handleComment} onEdit={openEdit} onPin={handlePin} onDeleteComment={handleDeleteComment} onVote={(id, oi) => dispatch(voteCampusPoll({ id, optionIndex: oi }))} canModerate={canModerate} currentUserId={currentUserId} />)}</Stack>
            )}
          </Box>

          {/* Side panels */}
          <Stack gap={2} sx={{ position: { md: "sticky" }, top: { md: 16 } }}>
            {loading && posts.length === 0 ? (
              <>{[0, 1, 2, 3].map((i) => <Card key={i} sx={{ p: 1.5 }}><Skeleton variant="text" width="40%" height={22} /><Skeleton variant="rounded" height={50} sx={{ mt: 1 }} /></Card>)}</>
            ) : (
              <>
                <SectionCard title="Your activity" color="#7c3aed" icon={<PersonOutline sx={{ fontSize: 16 }} />}>
                  <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", textAlign: "center", py: 1.5 }}>
                    {[[posts.length, "Posts", "#4f46e5"], [totalLikes, "Likes", "#db2777"], [totalComments, "Comments", "#0284c7"]].map(([value, label, c], i) => (
                      <Box key={label} sx={{ borderLeft: i ? `1px solid ${lineColor}` : "none" }}>
                        <Typography sx={{ fontWeight: 800, fontSize: 20, color: c, lineHeight: 1.2, fontVariantNumeric: "tabular-nums" }}>{value}</Typography>
                        <Typography sx={{ fontSize: 11.5, color: muted }}>{label}</Typography>
                      </Box>
                    ))}
                  </Box>
                </SectionCard>

                <SectionCard title="Trending on campus" color="#e11d48" icon={<LocalFireDepartment sx={{ fontSize: 16 }} />} bodySx={{ py: 0.5 }}>
                  {trending.length ? trending.map((item, i) => { const c = tagColors[i % tagColors.length]; return (
                    <Stack key={item.tag} direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 1.5, py: 0.75, "&:hover": { bgcolor: alpha(c, 0.05) } }}>
                      <Typography sx={{ fontSize: 13, fontWeight: 600, color: darken(c, 0.2) }}>#{item.tag}</Typography>
                      <Box sx={{ px: 0.8, borderRadius: "4px", fontSize: 11, fontWeight: 700, lineHeight: "18px", bgcolor: alpha(c, 0.12), color: darken(c, 0.25) }}>{item.count}</Box>
                    </Stack>
                  ); }) : <EmptyPanel>No trending tags yet. Add a #hashtag to a post to start one.</EmptyPanel>}
                </SectionCard>

                <SectionCard title="Upcoming events" color="#d97706" icon={<CalendarMonth sx={{ fontSize: 16 }} />}>
                  {upcomingEvents.length ? upcomingEvents.map((event, i) => { const c = tagColors[(i + 1) % tagColors.length]; const d = new Date(event.date); return (
                    <Stack key={event._id} direction="row" gap={1.2} alignItems="center" sx={{ px: 1.5, py: 0.9, borderBottom: `1px solid ${lineColor}`, "&:hover": { bgcolor: alpha(c, 0.04) } }}>
                      <Box sx={{ flexShrink: 0, width: 36, textAlign: "center", borderRadius: "6px", overflow: "hidden", border: `1px solid ${alpha(c, 0.35)}` }}>
                        <Box sx={{ bgcolor: c, color: "#fff", fontSize: 9.5, fontWeight: 700, lineHeight: "14px" }}>{d.toLocaleDateString("en-US", { month: "short" })}</Box>
                        <Box sx={{ fontSize: 15, fontWeight: 700, lineHeight: "20px", color: darken(c, 0.25) }}>{d.getDate()}</Box>
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography noWrap sx={{ fontSize: 13, fontWeight: 600, color: ink }}>{event.title}</Typography>
                        <Typography noWrap sx={{ fontSize: 12, color: muted }}>{[d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }), event.location].filter(Boolean).join(" • ")}</Typography>
                      </Box>
                    </Stack>
                  ); }) : <EmptyPanel>No upcoming events right now.</EmptyPanel>}
                  <Box sx={{ p: 1.5 }}><Button component={Link} to="/school/events" size="small" fullWidth variant="outlined">View all events</Button></Box>
                </SectionCard>

                <SectionCard title="Top contributors" color="#059669" icon={<PeopleOutline sx={{ fontSize: 16 }} />} bodySx={{ py: 0.5 }}>
                  {contributors.length ? contributors.map((item, i) => (
                    <Stack key={item.authorId || item.name} direction="row" alignItems="center" gap={1.2} sx={{ px: 1.5, py: 0.9, "&:hover": { bgcolor: alpha(avatarColor(item.name), 0.05) } }}>
                      <Typography sx={{ width: 16, fontSize: 12, fontWeight: 700, color: i < 3 ? "#d97706" : "#94a3b8", textAlign: "center" }}>{i + 1}</Typography>
                      <Avatar sx={{ width: 28, height: 28, fontSize: 11, fontWeight: 700, background: avatarBg(item.name) }}>{initials(item.name)}</Avatar>
                      <Typography noWrap sx={{ flex: 1, fontSize: 13, fontWeight: 500, color: ink }}>{item.name}</Typography>
                      <Typography sx={{ fontSize: 12, color: muted, fontWeight: 600 }}>{item.posts} {item.posts === 1 ? "post" : "posts"}</Typography>
                    </Stack>
                  )) : <EmptyPanel>No contributors yet.</EmptyPanel>}
                </SectionCard>
              </>
            )}
          </Stack>
        </Box>
      </Box>

      {/* Add photo */}
      <Dialog open={imageDialog} onClose={() => setImageDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add a photo</DialogTitle>
        <DialogContent>
          <TextField autoFocus fullWidth label="Image URL" type="url" value={imageDraft} sx={{ mt: 1 }} onChange={(e) => { setImageDraft(e.target.value); setImageBroken(false); }} onKeyDown={(e) => { if (e.key === "Enter" && imageDraft.trim()) applyImage(); }} placeholder="https://example.com/photo.jpg" helperText="Paste a link to an image. You'll see a preview below." />
          {imageDraft.trim() && !imageBroken && (<Box component="img" src={imageDraft.trim()} alt="Preview" onError={() => setImageBroken(true)} sx={{ mt: 1.5, width: "100%", maxHeight: 200, objectFit: "cover", borderRadius: "6px", border: `1px solid ${lineColor}` }} />)}
          {imageDraft.trim() && imageBroken && <Typography sx={{ mt: 1.5, fontSize: 12.5, color: "#dc2626" }}>This image couldn't be loaded. Check the URL.</Typography>}
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setImageDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={applyImage} disabled={!imageDraft.trim() || imageBroken}>Add photo</Button>
        </DialogActions>
      </Dialog>

      {/* Edit post */}
      <Dialog open={Boolean(editingPost)} onClose={() => setEditingPost(null)} fullWidth maxWidth="sm">
        <DialogTitle>Edit post</DialogTitle>
        <DialogContent>
          <TextField autoFocus fullWidth multiline minRows={3} maxRows={8} label="Post content" value={editContent} onChange={(e) => setEditContent(e.target.value)} inputProps={{ maxLength: 2000 }} sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setEditingPost(null)}>Cancel</Button>
          <Button variant="contained" onClick={saveEdit} disabled={!editContent.trim()}>Save</Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog open={Boolean(deleteTarget)} title="Delete this post?" description="The post, its likes and comments will be removed for everyone. This can't be undone." confirmLabel="Delete post" onConfirm={confirmDelete} onCancel={() => setDeleteTarget(null)} />

      <Snackbar open={Boolean(error || success)} autoHideDuration={4000} onClose={() => dispatch(clearCampusFeedNotice())} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={error ? "error" : "success"} variant="filled" onClose={() => dispatch(clearCampusFeedNotice())}>{error || success}</Alert>
      </Snackbar>
    </CampusShell>
  );
}