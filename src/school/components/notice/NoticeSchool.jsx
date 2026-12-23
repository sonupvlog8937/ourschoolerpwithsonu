import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  MenuItem,
  OutlinedInput,
  Paper,
  Select,
  TextField,
  Typography,
  IconButton,
  FormControl,
  InputLabel,
} from "@mui/material";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from "axios";
import { baseUrl } from "../../../environment";

const NoticeSchool = () => {
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    audience: "",
    classIds: [],
    classNames: [],
    sectionIds: [],
    sectionNames: [],
  });
  const [notices, setNotices] = useState([]);
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [audience, setAudience] = useState("all");
  const [isEditing, setIsEditing] = useState(false); // Track if we are in edit mode
  const [editNoticeId, setEditNoticeId] = useState(null); // Store the ID of the notice being edited

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Fetch Notices based on Audience
  const fetchNotices = async () => {
    try {
      const response = await axios.get(`${baseUrl}/notices/fetch/${audience}`);
      setNotices(response.data);
    } catch (error) {
      console.error("Error fetching notices", error);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, [audience]);

  useEffect(() => {
    Promise.all([
      axios.get(`${baseUrl}/class/fetch-all`),
      axios.get(`${baseUrl}/sections`),
    ]).then(([classResponse, sectionResponse]) => {
      setClasses(classResponse.data?.data || []);
      setSections(sectionResponse.data?.data || []);
    }).catch((error) => console.error("Error fetching notice targets", error));
  }, []);

  const handleClassSelection = (event) => {
    const classIds = typeof event.target.value === "string" ? event.target.value.split(",") : event.target.value;
    const classNames = classes.filter((item) => classIds.includes(item._id)).map((item) => item.class_text);
    setFormData((prev) => ({ ...prev, classIds, classNames }));
  };

  const handleSectionSelection = (event) => {
    const sectionIds = typeof event.target.value === "string" ? event.target.value.split(",") : event.target.value;
    const sectionNames = sections.filter((item) => sectionIds.includes(item._id)).map((item) => item.name);
    setFormData((prev) => ({ ...prev, sectionIds, sectionNames }));
  };

  // Add or Edit Notice
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isEditing) {
      // Update notice
      try {
        await axios.put(`${baseUrl}/notices/${editNoticeId}`, formData);
        alert("Notice updated successfully!");
        setIsEditing(false); // Reset to add mode
        setEditNoticeId(null); // Clear edit ID
      } catch (error) {
        alert("Failed to update notice.");
      }
    } else {
      // Add new notice
      try {
        await axios.post(`${baseUrl}/notices/add`, formData);
        alert("Notice added successfully!");
      } catch (error) {
        alert("Failed to add notice.");
      }
    }

    setFormData({ title: "", message: "", audience: "", classIds: [], classNames: [], sectionIds: [], sectionNames: [] }); // Clear form
    fetchNotices(); // Refresh notices list
  };

  // Set form data for editing
  const handleEdit = (notice) => {
    setFormData({
      title: notice.title,
      message: notice.message,
      audience: notice.audience,
      classIds: notice.classIds || [],
      classNames: notice.classNames || [],
      sectionIds: notice.sectionIds || [],
      sectionNames: notice.sectionNames || [],
    });
    setIsEditing(true);
    setEditNoticeId(notice._id);
  };

  // Delete Notice
  const handleDelete = async (id) => {
    if(confirm("Are you sure you want to delete?")){
        try {
            await axios.delete(`${baseUrl}/notices/${id}`);
            alert("Notice deleted successfully!");
            fetchNotices();
          } catch (error) {
            alert("Failed to delete notice.");
          }
    }
    
  };

  return (
    <>
    <Box>
        <Typography  variant="h2" sx={{textAlign:"center"}}>Notice</Typography></Box>
      <Box component="form" onSubmit={handleSubmit} sx={{ p: 2 }}>
        <Typography variant="h6" >{isEditing ? "Edit Notice" : "Create New Notice"}</Typography>
        <TextField
          label="Title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          fullWidth
          margin="normal"
          required
        />
        <TextField
          label="Message"
          name="message"
          value={formData.message}
          onChange={handleChange}
          fullWidth
          multiline
          rows={4}
          margin="normal"
          required
        />
        <Select
          name="audience"
          value={formData.audience}
          onChange={handleChange}
          displayEmpty
          fullWidth
          required
          sx={{ my: 2 }}
        >
          <MenuItem value="" disabled>Select Audience</MenuItem>
          <MenuItem value="student">Student</MenuItem>
          <MenuItem value="teacher">Teacher</MenuItem>
        </Select>

        {formData.audience === "student" && (
          <>
            <FormControl fullWidth sx={{ my: 1 }}>
              <InputLabel id="notice-class-label">Classes</InputLabel>
              <Select
                labelId="notice-class-label"
                multiple
                value={formData.classIds}
                onChange={handleClassSelection}
                input={<OutlinedInput label="Classes" />}
                renderValue={(selected) => (
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                    {selected.map((id) => {
                      const item = classes.find((cls) => cls._id === id);
                      return <Chip key={id} label={item?.class_text || id} size="small" />;
                    })}
                  </Box>
                )}
              >
                {classes.map((item) => (
                  <MenuItem key={item._id} value={item._id}>{item.class_text}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth sx={{ my: 1 }}>
              <InputLabel id="notice-section-label">Sections</InputLabel>
              <Select
                labelId="notice-section-label"
                multiple
                value={formData.sectionIds}
                onChange={handleSectionSelection}
                input={<OutlinedInput label="Sections" />}
                renderValue={(selected) => (
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                    {selected.map((id) => {
                      const item = sections.find((section) => section._id === id);
                      return <Chip key={id} label={item?.name || id} size="small" />;
                    })}
                  </Box>
                )}
              >
                {sections.map((item) => (
                  <MenuItem key={item._id} value={item._id}>{item.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </>
        )}

        <Button type="submit" variant="contained" color="primary">
          {isEditing ? "Save Changes" : "Add Notice"}
        </Button>
        {isEditing && (
          <Button
            onClick={() => {
              setIsEditing(false);
              setFormData({ title: "", message: "", audience: "", classIds: [], classNames: [], sectionIds: [], sectionNames: [] });
              setEditNoticeId(null);
            }}
            color="secondary"
            sx={{ ml: 2 }}
          >
            Cancel
          </Button>
        )}
      </Box>

      <Box>
        <Typography sx={{textAlign:"center"}} variant="h3">Notice For <span style={{textTransform:"capitalize",color:"darkgreen"}}>{audience}</span></Typography>
        <Button variant="outlined" onClick={() => setAudience("student")}>Student Notices</Button>
        <Button variant="outlined" onClick={() => setAudience("teacher")} sx={{ ml: 2 }}> Teacher Notices</Button>
        <Button variant="outlined" onClick={() => setAudience("all")} sx={{ ml: 2 }}> All Notices</Button>
     
        <Box sx={{ mt: 2 }}>
          {notices.map((notice) => (
            <Paper key={notice._id} sx={{ p: 2, m: 2, display: "inline-block"}}>
              <Box>
                <Typography variant="h5">{notice.title}</Typography>
                <Typography variant="p">{notice.message}</Typography>
                <Typography variant="body2" sx={{ mt: 1, display: "block" }}>
                  Audience: {notice.audience} <br/>
                  {notice.classNames?.length > 0 && <>Classes: {notice.classNames.join(", ")} <br/></>}
                  {notice.sectionNames?.length > 0 && <>Sections: {notice.sectionNames.join(", ")} <br/></>}
                  Posted On: {new Date(notice.date).toLocaleDateString()}
                </Typography>
              </Box>
              <Box>
                <IconButton onClick={() => handleEdit(notice)} color="primary">
                  <EditIcon />
                </IconButton>
                <IconButton onClick={() => handleDelete(notice._id)} color="secondary">
                  <DeleteIcon />
                </IconButton>
              </Box>
            </Paper>
          ))}
        </Box>
      </Box>
    </>
  );
};

export default NoticeSchool;
