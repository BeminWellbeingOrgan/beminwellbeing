/* Starts the hobbies survey on hobbies.html. */
(function () {
  "use strict";
  var hub = window.WellbeingHub;
  var data = window.WellbeingHubData;
  if (hub && data && data.hobbies) hub.createSurvey(data.hobbies);
})();
