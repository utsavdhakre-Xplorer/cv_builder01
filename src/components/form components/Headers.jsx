import React, { useRef } from "react";

const Headers = ({ data = {}, setData }) => {
  const photoInputRef = useRef(null);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("Photo must be under 2MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setData({ ...data, photo: ev.target.result });
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setData({ ...data, photo: null });
    if (photoInputRef.current) photoInputRef.current.value = "";
  };

  return (
    <div className="headers-container">
      <div className="section-header">
        <h3>GENERAL INFORMATION</h3>

        {/* Photo Upload */}
        <div className="photo-upload-row">
          <div className="photo-preview-wrap">
            {data.photo ? (
              <img src={data.photo} alt="Profile" className="photo-preview" />
            ) : (
              <div className="photo-placeholder">
                <span>👤</span>
              </div>
            )}
          </div>
          <div className="photo-actions">
            <button
              type="button"
              className="photo-upload-btn"
              onClick={() => photoInputRef.current?.click()}
            >
              {data.photo ? "Change Photo" : "Upload Photo"}
            </button>
            {data.photo && (
              <button type="button" className="photo-remove-btn" onClick={removePhoto}>
                Remove
              </button>
            )}
            <small className="photo-hint">JPG or PNG, max 2MB. Optional.</small>
          </div>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handlePhotoChange}
          />
        </div>

        <input
          type="text"
          placeholder="Full Name"
          value={data.name || ""}
          onChange={(e) => setData({ ...data, name: e.target.value })}
        />
        <input
          type="text"
          placeholder="Professional Title (e.g. Full-Stack Developer)"
          value={data.title || ""}
          onChange={(e) => setData({ ...data, title: e.target.value })}
        />
        <input
          type="email"
          placeholder="Email"
          value={data.email || ""}
          onChange={(e) => setData({ ...data, email: e.target.value })}
        />
        <input
          type="tel"
          placeholder="Phone"
          value={data.phone || ""}
          onChange={(e) => setData({ ...data, phone: e.target.value })}
        />
        <input
          type="text"
          placeholder="Location (City, Country)"
          value={data.location || ""}
          onChange={(e) => setData({ ...data, location: e.target.value })}
        />
        <input
          type="text"
          placeholder="Website / Portfolio URL"
          value={data.website || ""}
          onChange={(e) => setData({ ...data, website: e.target.value })}
        />
        <input
          type="text"
          placeholder="GitHub URL"
          value={data.github || ""}
          onChange={(e) => setData({ ...data, github: e.target.value })}
        />
        <input
          type="text"
          placeholder="LinkedIn URL"
          value={data.linkedin || ""}
          onChange={(e) => setData({ ...data, linkedin: e.target.value })}
        />
      </div>
    </div>
  );
};

export default Headers;