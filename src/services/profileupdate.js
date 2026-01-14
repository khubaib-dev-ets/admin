import http from "./http";

export const adminUpdateProfile = async ({
  firstName,
  lastName,
  email,
  phone,
  imageFile,
}) => {
  const formData = new FormData();

  if (imageFile) {
    formData.append("picture", imageFile);
  }

  // Text fields must be sent as Query Parameters (params), 
  // while the file is sent in the Request Body (FormData).
  return http.post("/api/Admin/AdminUpdate", formData, {
    params: {
      FirstName: firstName,
      LastName: lastName,
      Email: email,
      PhoneNo: phone,
      Password: "",
    },
    headers: { "Content-Type": "multipart/form-data" },
  });
};
