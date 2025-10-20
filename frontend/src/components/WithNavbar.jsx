import React from "react";

const WithNavbar = ({ Navbar, Component }) => {
  return (
    <>
      <Navbar />
      <Component />
    </>
  );
};

export default WithNavbar;
