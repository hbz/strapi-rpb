import { useState, useEffect } from 'react';
import { auth } from '@strapi/helper-plugin';

// OPAC base URLs, delivered by the backend from the LINK_* env vars.
// No in-code defaults: `links` stays null until the fetch succeeds.
let linksPromise = null;

const fetchLinks = () => {
  if (!linksPromise) {
    linksPromise = fetch(`${strapi.backendURL}/lookup/config`, {
      headers: { 'Authorization': `Bearer ${auth.getToken()}` },
    })
      .then((response) => {
        if (!response.ok) {
          linksPromise = null;
          throw new Error(`Error! status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => data.links);
  }
  return linksPromise;
};

export const useLookupLinks = () => {
  const [links, setLinks] = useState(null);

  useEffect(() => {
    let active = true;
    fetchLinks()
      .then((loaded) => {
        if (active) setLinks(loaded);
      })
      .catch((err) => {
        console.log(`Error! ${err.message}`);
      });
    return () => {
      active = false;
    };
  }, []);

  return links;
};
