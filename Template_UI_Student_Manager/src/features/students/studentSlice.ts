import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface Student {
  id: string;
  name: string;
  age: number;
  grade: string;
}

interface StudentState {
  status: "idle" | "loading" | "succeeded" | "failed";
  students: Student[];
  error: string | null;
}

const initialState: StudentState = {
  status: "idle",
  students: [],
  error: null,
};

const API_URL = "http://localhost:8080/students";

export const fetchStudents = createAsyncThunk("student/fetch", async () => {
  const res = await axios.get(API_URL);
  return res.data as Student[];
});

export const addStudent = createAsyncThunk(
  "student/add",
  async (student: Omit<Student, "id">) => {
    const res = await axios.post(API_URL, student);
    return res.data as Student;
  }
);

export const updateStudent = createAsyncThunk(
  "student/update",
  async (student: Student) => {
    const res = await axios.put(`${API_URL}/${student.id}`, student);
    return res.data as Student;
  }
);

export const deleteStudent = createAsyncThunk(
  "student/delete",
  async (id: string) => {
    await axios.delete(`${API_URL}/${id}`);
    return id;
  }
);

export const studentSlice = createSlice({
  name: "student",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // fetch
      .addCase(fetchStudents.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchStudents.fulfilled,
        (state, action: PayloadAction<Student[]>) => {
          state.status = "succeeded";
          state.students = action.payload;
        }
      )
      .addCase(fetchStudents.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Fetch failed";
      })
      // add
      .addCase(addStudent.fulfilled, (state, action) => {
        state.students.unshift(action.payload);
      })
      // update
      .addCase(updateStudent.fulfilled, (state, action) => {
        const idx = state.students.findIndex((s) => s.id === action.payload.id);
        if (idx !== -1) state.students[idx] = action.payload;
      })
      // delete
      .addCase(
        deleteStudent.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.students = state.students.filter(
            (s) => s.id !== action.payload
          );
        }
      );
  },
});

export default studentSlice.reducer;
