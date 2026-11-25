/* Starts the strengths survey on strengths.html. */
(function () {
  "use strict";
  var hub = window.WellbeingHub;
  var data = window.WellbeingHubData;
  if (hub && data && data.strengths) hub.createSurvey(data.strengths);
})();
