module.exports = {
  login: require("./login"),
  logout: require("./logout"),
  signup: require("./signup"),
  ...require("./session"),
  ...require("./loginViaOuterService"),
};
