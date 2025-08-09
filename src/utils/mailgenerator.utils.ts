import mailGen from "mailgen";

const mailGenerator = new mailGen({
  theme: "default",
  product: {
    name: "FinWise-Finance",
    logo: "https://www.finwise.com/LOGO.svg",
    link: "https://www.finwise.com/LOGO.svg"
  }
});

export default mailGenerator;