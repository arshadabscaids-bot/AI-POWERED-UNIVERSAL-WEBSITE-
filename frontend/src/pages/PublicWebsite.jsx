
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import RealEstatePreview from "../RealEstatePreview";
import EducationPreview from "../EducationPreview";
import HospitalPreview from "../HospitalPreview";
import BusinessPreview from "../BusinessPreview";
import WholesaleRetailPreview from "../WholesaleRetailPreview";
import ManufacturingPreview from "../ManufacturingPreview";
import RestaurantPreview from "../RestaurantPreview";
import PortfolioPreview from "../PortfolioPreview";

function PublicWebsite() {
  const params = useParams();

  const websiteId =
    params.websiteId ||
    window.__PUBLIC_WEBSITE_ID__ ||
    "";

  const [website, setWebsite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadWebsite() {
      try {
        let websiteData = null;

        // STEP 1: Load website data embedded in this Netlify site.
        try {
          const staticResponse = await fetch(
            "/website.json",
            {
              cache: "no-store"
            }
          );

          if (staticResponse.ok) {
            const staticData = await staticResponse.json();

            websiteData =
              staticData.website || staticData;
          }
        } catch (staticError) {
          console.log(
            "Static website data not available. Trying API."
          );
        }

        // STEP 2: Fallback for local public preview.
        if (!websiteData) {
          if (
            !websiteId ||
            websiteId === "__WEBSITE_ID__"
          ) {
            throw new Error("Website ID is missing.");
          }

          const response = await fetch(
            `/api/public/websites/${encodeURIComponent(
              websiteId
            )}`
          );

          const data = await response.json();

          if (!response.ok) {
            throw new Error(
              data.error ||
              data.message ||
              "Website not found."
            );
          }

          websiteData = data.website || data;
        }

        if (!websiteData) {
          throw new Error(
            "Website information is unavailable."
          );
        }

        if (active) {
          setWebsite(websiteData);
          setError("");
        }

      } catch (err) {
        if (active) {
          setError(
            err.message ||
            "Unable to load your website."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadWebsite();

    return () => {
      active = false;
    };
  }, [websiteId]);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          fontFamily: "Arial, sans-serif",
          background: "#ffffff",
          color: "#222222"
        }}
      >
        <div style={{ textAlign: "center" }}>
          <h2>Loading Your Website</h2>
          <p>Please wait...</p>
        </div>
      </div>
    );
  }

  if (error || !website) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          textAlign: "center",
          padding: 30,
          fontFamily: "Arial, sans-serif",
          background: "#ffffff",
          color: "#222222"
        }}
      >
        <div>
          <h2>Website Unavailable</h2>
          <p>
            {error ||
              "This website could not be found."}
          </p>
        </div>
      </div>
    );
  }

  const props = {
    website,
    websiteId: website.id || websiteId,
    details: website.details || {},
    design: website.design || {}
  };

  switch (website.category) {
    case "Real Estate":
      return <RealEstatePreview {...props} />;

    case "Education":
      return <EducationPreview {...props} />;

    case "Healthcare":
      return <HospitalPreview {...props} />;

    case "Business":
      return <BusinessPreview {...props} />;

    case "Wholesale & Retail":
      return <WholesaleRetailPreview {...props} />;

    case "Manufacturing":
      return <ManufacturingPreview {...props} />;

    case "Restaurant":
      return <RestaurantPreview {...props} />;

    case "Portfolio":
      return <PortfolioPreview {...props} />;

    default:
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "grid",
            placeItems: "center",
            padding: 30,
            textAlign: "center"
          }}
        >
          <div>
            <h2>Website Category Not Supported</h2>
            <p>
              {website.category || "Unknown Category"}
            </p>
          </div>
        </div>
      );
  }
}

export default PublicWebsite;
