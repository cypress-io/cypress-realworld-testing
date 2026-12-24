module.exports = {
  siteUrl: process.env.SITE_URL,
  generateRobotsTxt: true,
  // The build can't tell when a lesson last changed, so leave the dates out
  // instead of reporting the time of the build.
  autoLastmod: false,
  changefreq: undefined,
  priority: undefined,
}
