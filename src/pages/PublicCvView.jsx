import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { PDFViewer } from "@react-pdf/renderer";
import API from "../api";

import PDFlayoutOne from "../components/pdf components/Layout-One/LayoutOnePDF.jsx";
import PDFlayoutTwo from "../components/pdf components/Layout-Two/LayoutTwoPDF.jsx";
import PDFlayoutThree from "../components/pdf components/Layout-Three/LayoutThreePDF.jsx";

const PublicCvView = () => {
  const { publicId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get(`/api/cv/public/${publicId}`)
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Public CV load error:", err);
        setError("This CV is not available or the link is invalid.");
        setLoading(false);
      });
  }, [publicId]);

  const getPdfLayout = (layout, props) => {
    switch (layout) {
      case "layout1": return <PDFlayoutOne {...props} />;
      case "layout2": return <PDFlayoutTwo {...props} />;
      case "layout3": return <PDFlayoutThree {...props} />;
      default: return <PDFlayoutOne {...props} />;
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", fontFamily: "system-ui" }}>
        <h2>Loading CV...</h2>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100vh", fontFamily: "system-ui", textAlign: "center", padding: 20 }}>
        <h2 style={{ color: "#dc2626" }}>Oops!</h2>
        <p>{error}</p>
        <button
          onClick={() => navigate("/")}
          style={{ marginTop: 20, padding: "10px 20px", background: "#2563eb", color: "white", border: "none", borderRadius: 8, cursor: "pointer" }}
        >
          Go to ResumeBaker
        </button>
      </div>
    );
  }

  return (
    <div style={{ height: "100vh", width: "100vw", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <header style={{ background: "white", padding: "12px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #e5e7eb", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
        <div style={{ fontWeight: 700, fontSize: 18, color: "#1f2937" }}>
          {data.formData?.generalInfo?.name || "Shared CV"}'s Resume
        </div>
        <button
          onClick={() => navigate("/")}
          style={{ padding: "6px 12px", background: "#f3f4f6", border: "1px solid #d1d5db", borderRadius: 6, cursor: "pointer", fontSize: 14 }}
        >
          Create your own
        </button>
      </header>
      <div style={{ flex: 1, background: "#525659" }}>
        <PDFViewer width="100%" height="100%" style={{ border: "none" }} showToolbar={true}>
          {getPdfLayout(data.layout, {
            ...data.formData,
            visibleSections: data.visibleSections,
            style: data.customStyles,
          })}
        </PDFViewer>
      </div>
    </div>
  );
};

export default PublicCvView;
