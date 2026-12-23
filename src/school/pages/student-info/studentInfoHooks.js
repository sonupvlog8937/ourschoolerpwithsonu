import { useEffect, useRef, useState } from "react";
import { fetchStudentDropdown } from "../../../state/studentInfoSlice";

export function useStudentDropdownOptions(dispatch, search, classId = "", section = "") {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  useEffect(() => {
    const currentRequest = requestId.current + 1;
    requestId.current = currentRequest;
    const timer = setTimeout(async () => {
      setLoading(true);
      const result = await dispatch(fetchStudentDropdown({
        search: search.trim(),
        classId,
        section,
        limit: 20,
      }));
      if (requestId.current !== currentRequest) return;
      setLoading(false);
      if (result.meta.requestStatus === "fulfilled") {
        setOptions(result.payload);
        setError("");
      } else {
        setError(result.payload || "Unable to load students");
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      if (requestId.current === currentRequest) requestId.current += 1;
    };
  }, [dispatch, search, classId, section]);

  return { options, loading, error };
}
