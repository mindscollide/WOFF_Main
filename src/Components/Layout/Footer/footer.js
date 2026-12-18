import React from "react";
import styles from "./footer.module.css";

const Footer = () => {
  // code to get year
  const date = new Date();
  const year = date.getFullYear();

  return (
    <>
      <section className={styles.footer}>
        <section className={styles.innerContent}>
          {/* empty, so the copyright stays on the right */}
          <div />
          <div>
            <small>{`© ${year} Minds Collide All Rights Reserved`}</small>{" "}
          </div>
        </section>
      </section>
    </>
  );
};

export default Footer;
