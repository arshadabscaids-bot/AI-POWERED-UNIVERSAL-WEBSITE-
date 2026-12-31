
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
  const { websiteId } = useParams();

  const [website, setWebsite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadWebsite() {
      try {
        const response = await fetch(
          `/api/public/websites/${websiteId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Website not found.");
        }

        if (active) {
          setWebsite(data.website || data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load website.");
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
    return <div style={{ padding: 40, textAlign: "center" }}>
      Loading website...
    </div>;
  }

  if (error || !website) {
    return <div style={{ padding: 40, textAlign: "center" }}>
      <h2>Website Unavailable</h2>
      <p>{error || "This website could not be found."}</p>
    </div>;
  }

  const props = {
    website,
    websiteId,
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
      return <div style={{ padding: 40, textAlign: "center" }}>
        <h2>Website Category Not Supported</h2>
      </div>;
  }
}

export default PublicWebsite;
