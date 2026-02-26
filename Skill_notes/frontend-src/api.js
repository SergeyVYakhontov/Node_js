const PREFIX = "/api/";

const req = (url, options = {}) => {
  const { body } = options;

  return fetch((PREFIX + url).replace(/\/\/$/, ""), {
    ...options,
    body: body ? JSON.stringify(body) : null,
    headers: {
      ...options.headers,
      ...(body
        ? {
            "Content-Type": "application/json",
          }
        : null),
    },
  }).then((res) =>
    res.ok
      ? res.json()
      : res.text().then((message) => {
          throw new Error(message);
        }),
  );
};

const reqBlob = (url, options = {}) => {
  const { body } = options;

  return fetch((PREFIX + url).replace(/\/\/$/, ""), {
    ...options,
    body: body ? JSON.stringify(body) : null,
    headers: {
      ...options.headers,
      ...(body
        ? {
            "Content-Type": "application/json",
          }
        : null),
    },
  }).then((res) =>
    res.ok
      ? res
      : res.text().then((message) => {
          throw new Error(message);
        }),
  );
};

export const getNotes = async (params = {}) => {
  const searchParams = new URLSearchParams(params);

  return await req(`notes?${searchParams.toString()}`, { method: "GET" });
};

export const createNote = async (title, text) => {
  return await req("notes", { method: "POST", body: { title, text } });
};

export const getNote = async (id) => {
  return await req(`notes/${id}/read`, { method: "GET" });
};

export const archiveNote = async (id) => {
  return await req(`notes/${id}/archive`, { method: "PATCH", body: {} });
};

export const unarchiveNote = async (id) => {
  return await req(`notes/${id}/unarchive`, { method: "PATCH", body: {} });
};

export const editNote = async (id, title, text) => {
  return await req(`notes/${id}/edit`, { method: "PUT", body: { title, text } });
};

export const deleteNote = async (id) => {
  return await req(`notes/${id}/delete`, { method: "DELETE" });
};

export const deleteAllArchived = async () => {
  return await req(`notes/allArchived`, { method: "DELETE" });
};

export const notePdfUrl = async (id) => {
  event.preventDefault();
  event.stopPropagation();

  const resBlob = await reqBlob(`notes/${id}/notePdfUrl`, { method: "GET" });

  const pdfBlob = await resBlob.blob();
  const url = URL.createObjectURL(pdfBlob);

  const a = document.createElement("a");

  a.href = URL.createObjectURL(pdfBlob);
  a.download = `note-pdf-${Date.now()}.pdf`;

  document.body.appendChild(a);
  a.click();

  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
