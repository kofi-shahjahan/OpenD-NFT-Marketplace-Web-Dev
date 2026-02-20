import React, { useEffect, useState } from "react";
import { Actor, HttpAgent } from "@dfinity/agent";
import { idlFactory } from "../../../declarations/nft";
import { idlFactory as tokenIdlFactory } from "../../../declarations/token"
import { Principal } from "@dfinity/principal";
import Button from "./Button";
import { opend_backend } from "../../../declarations/opend_backend";
import CURRENT_USER_ID from "../main";
import PriceLabel from "./PriceLabel";

const logo = "/logo.png";

function Item(props) {
  const [agent, setAgent] = useState(null);
  const [name, setName] = useState("");
  const [owner, setOwner] = useState("");
  const [image, setImage] = useState();
  const [button, setButton] = useState(null);
  const [priceInput, setPriceInput] = useState(null);
  const [loaderHidden, setLoaderHidden] = useState(true);
  const [blur, setBlur] = useState();
  const [sellStatus, setSellStatus] = useState("");
  const [priceLabel, setPriceLabel] = useState();
  const [shouldDisplay, setDisplay] = useState(true);

  const id = props.id;

  useEffect(() => {
    async function initAgent() {
      const agent_const = await HttpAgent.create({ 
        host: "http://127.0.0.1:4943" 
      });

      if (import.meta.env.DFX_NETWORK !== "ic") {
        await agent_const.fetchRootKey();
      }
      setAgent(agent_const);
    }
    initAgent();
  }, []);

  let NFTActor;
  useEffect(() => {
    if (!agent) return; 

    async function loadNFT() {
      NFTActor = Actor.createActor(idlFactory, {
        agent: agent, 
        canisterId: id
      });

      try {
        const nftName = await NFTActor.getName();
        const nftOwner = await NFTActor.getOwner();
        const imageData = await NFTActor.getAsset();
        const imageContent = new Uint8Array(imageData);
        const image = URL.createObjectURL(new Blob([imageContent.buffer], { type: "image/png" }));

        setName(nftName);
        setOwner(nftOwner);
        setImage(image);

        if (props.role === "collection") {
          const nftIsListed = await opend_backend.isListed(id);

          if (nftIsListed) {
            setOwner("OpenD");
            setBlur({ filter: "blur(4px)" });
            setSellStatus("Listed");
            return;
          } else {
            setButton(<Button handleClick={handleSell} text="Sell" />);
          }
        } else if (props.role === "discover") {
          const originalOwner = await opend_backend.getOriginalOwner(id);
          if (originalOwner.toString() != CURRENT_USER_ID) {
            setButton(<Button handleClick={handleBuy} text="Buy" />);
          }

          const price = await opend_backend.getListedNFTPrice(props.id);
          setPriceLabel(<PriceLabel sellPrice={price.toString()} />)
          
        }

        } catch (err) {
          console.error("Error while loading NFT:", err);
        }
    } 

    loadNFT();
  }, [agent]);

  let price;
  function handleSell() {
    console.log("Sell button clicked for NFT ID:", id.toString());
    setPriceInput(
      <input
        placeholder="Price in DANG"
        type="number"
        className="price-input"
        value={price}
        onChange={(e) => (price = e.target.value)}
      />
    );
    setButton(
      <Button handleClick={sellItem} text="Confirm" />
    );
  }

  async function sellItem() {
    setBlur({ filter: "blur(4px)" });
    setLoaderHidden(false);
    console.log("Confirm sell clicked for NFT ID:", id.toString(), "with price:", price);
    const listingResult = await opend_backend.listItem(id, Number(price));
    console.log("Listing result:", listingResult);
    if (listingResult === "Success") {
      const openDId = await opend_backend.getOpenDCanisterID();
      console.log("OpenD Canister ID:", openDId.toString());
      const transferResult = await NFTActor.transferOwnership(openDId);
      console.log("transfer: " + transferResult);
      if (transferResult === "Success.") {
        setOwner("OpenD");
        setButton(null);
        setPriceInput(null);
        setLoaderHidden(true);
        setSellStatus("Listed");
      }
    }
  }

async function handleBuy() {
  console.log("Buy button clicked for NFT ID:", id.toString());
  setLoaderHidden(false)
  const tokenActor = await Actor.createActor(
    tokenIdlFactory,
    {
      agent, 
      canisterId: Principal.fromText("lz3um-vp777-77777-aaaba-cai")
    }
  );

  const sellerId = await opend_backend.getOriginalOwner(id)
  const itemPrice = await opend_backend.getListedNFTPrice(id)

  const result = await tokenActor.transfer(sellerId, itemPrice)
  console.log("Result of money transfer:", result)
  if (result == "Success!") {
    const transferResult = await opend_backend.completePurchase(id, sellerId, CURRENT_USER_ID);
    console.log("Purchase result: " + transferResult);
    setLoaderHidden(true);
    setDisplay(false);
  }
}

return (
    <div style={{display: shouldDisplay ? "inline" : "none"}} className="disGrid-item">
      <div className="disPaper-root disCard-root makeStyles-root-17 disPaper-elevation1 disPaper-rounded">
        <img
          style={blur}
          className="disCardMedia-root makeStyles-image-19 disCardMedia-media disCardMedia-img"
          src={image}
        />
        <div className="lds-ellipsis" hidden={loaderHidden}>
          <div></div>
          <div></div>
          <div></div>
          <div></div>
        </div>
        <div className="disCardContent-root">
          {priceLabel}
          <h2 className="disTypography-root makeStyles-bodyText-24 disTypography-h5 disTypography-gutterBottom">
            {name}<span className="purple-text"> {sellStatus}</span>
          </h2>
          <p className="disTypography-root makeStyles-bodyText-24 disTypography-body2 disTypography-colorTextSecondary">
            Owner: {owner.toString()}
          </p>
          {priceInput}
          {button}
        </div>
      </div>
    </div>
  );
}

export default Item;
