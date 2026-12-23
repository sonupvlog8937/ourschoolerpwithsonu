import { useEffect, useState } from "react";
import { Box, Button, MenuItem, Paper, Select, TextField, Typography } from "@mui/material";
import axios from "axios";
import { baseUrl } from "../../../environment";
import NoData from "../../../basic utility components/NoData";

const NoticeTeacher = () => {
 

 


  const [notices, setNotices] = useState([]);

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const token = localStorage.getItem("token");
        const config = {
          headers: {
            Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}`,
          },
        };
        const [legacyResponse, dashboardResponse] = await Promise.allSettled([
          axios.get(`${baseUrl}/notices/fetch/teacher`, config),
          axios.get(`${baseUrl}/dashboard/recent-notices?limit=50`, config),
        ]);

        const legacyItems = legacyResponse.status === "fulfilled"
          ? (Array.isArray(legacyResponse.value.data) ? legacyResponse.value.data : [])
          : [];
        const dashboardItems = dashboardResponse.status === "fulfilled"
          ? (dashboardResponse.value.data?.data?.notices || [])
          : [];

        const combined = [
          ...legacyItems.map((notice) => ({
            ...notice,
            description: notice.message,
            date: notice.date,
            type: "notice",
          })),
          ...dashboardItems
            .filter((item) => item.type === "circular")
            .map((item) => ({
              _id: item._id,
              title: item.title,
              message: item.description,
              date: item.createdAt,
              type: "circular",
            })),
        ]
          .filter((item, index, list) =>
            list.findIndex((candidate) =>
              candidate._id === item._id ||
              (candidate.title === item.title && candidate.message === item.message)
            ) === index
          )
          .sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0));

        setNotices(combined);
      } catch (error) {
        console.error("Error fetching notices", error);
      }
    };
    fetchNotices();
  }, []);

  return (<>
   
    <Box>
      <Typography sx={{textAlign:"center"}} variant="h4">Notice Board</Typography>
    
    {notices.length<1 ? <NoData text={'There is no Notice.'} />: 
    
      <Box sx={{ mt: 2 }}>
        {notices.map((notice) => (
          <Paper key={notice._id} sx={{ p: 2, m: 2, display:"inline-block", background:"lightgreen" }}>
            <Typography variant="h5">{notice.title}</Typography>
            {notice.type === "circular" && (
              <Typography variant="caption" sx={{ display: "block", color: "#0d9488", fontWeight: 700 }}>
                Circular
              </Typography>
            )}
            <Typography variant="body1">{notice.message || notice.description}</Typography>
            <Typography variant="body2" sx={{ mt: 1, display: "block" }}>
              {/* Audiance:  {notice.audience} <br/> */}
              Posted On:  {new Date(notice.date).toLocaleDateString()}
            </Typography>
          </Paper>
        ))}
      </Box>
    }
    </Box>

    </>
  );
};

export default NoticeTeacher;
