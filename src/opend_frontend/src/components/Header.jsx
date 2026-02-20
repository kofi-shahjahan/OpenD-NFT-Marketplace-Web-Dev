import React, { useEffect } from "react";
import logo from "/logo.png";
import { BrowserRouter, Link, Route, Routes } from "react-router";
import homeImage from "/home-img.png";
import Minter from "./Minter";
import Gallery from "./Gallery";
import { opend_backend } from "../../../declarations/opend_backend";
import CURRENT_USER_ID from "../main";

function Header() { 
  const [userOwnedGallery, setOwnedGallery] = React.useState();
  const [listingGallery, setListingGallery] = React.useState();

  async function getNFTs() {
    const userNFTIds = await opend_backend.getOwnedNFTs(CURRENT_USER_ID);
    console.log("User NFTs:", userNFTIds);
    setOwnedGallery(<Gallery title="My NFTs" ids={userNFTIds} role="collection"/>);

    const listedNFTIds = await opend_backend.getListedNFTs();
    console.log("Listed NFTs:", listedNFTIds);
    setListingGallery(<Gallery title="Discover" ids={listedNFTIds} role="discover"/>);
  }

  useEffect(() => {
    getNFTs();
  }, []);

  return (
    <BrowserRouter>
      <div className="app-root-1">
        <header className="Paper-root AppBar-root AppBar-positionStatic AppBar-colorPrimary Paper-elevation4">
          <div className="Toolbar-root Toolbar-regular header-appBar-13 Toolbar-gutters">
            <div className="header-left-4"></div>
            <img className="header-logo-11" src={logo} />
            <div className="header-vertical-9"></div>
            <h5 className="Typography-root header-logo-text">
              <Link to="/">OpenD</Link>
            </h5>
            <div className="header-empty-6"></div>
            <div className="header-space-8"></div>
            <button className="ButtonBase-root Button-root Button-text header-navButtons-3">
              <Link to="/discover" reloadDocument={true}>
                Discover
              </Link>
            </button>
            <button className="ButtonBase-root Button-root Button-text header-navButtons-3">
              <Link to="/minter">
                Minter
              </Link>
            </button>
            <button className="ButtonBase-root Button-root Button-text header-navButtons-3">
              <Link to="/collection" reloadDocument={true}>
                My NFTs
              </Link>
            </button>
          </div>
        </header>
      </div>
      <Routes>
        <Route path="/" element={
          <img className="bottom-space" src={homeImage} />
        } />
        <Route path="/discover" element={
          <div>{listingGallery}</div>
        } />
        <Route path="/minter" element={
          <Minter />
        } />
        <Route path="/collection" element={<div>{userOwnedGallery}</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default Header;
