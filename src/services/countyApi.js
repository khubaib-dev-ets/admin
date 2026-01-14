import http from "./http";

export const getAllCounties = () => {
    return http.get("/api/Admin/GetAllCounties");
};

export const addCounty = (countyName) => {
    return http.post("/api/Admin/AddCounty", { countyName });
};

export const updateCounty = (countyId, countyName) => {
    return http.put(`/api/Admin/UpdateCounty/${countyId}`, { countyName });
};

export const deleteCounty = (countyId) => {
    return http.delete(`/api/Admin/DeleteCounty/${countyId}`);
};
