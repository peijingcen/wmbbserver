'use strict';

var userModel = require('../../../models/user.js');
var pushContModel = require('../../../models/pushCont.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        pushContModel.getpushConts(req.query.port, req.query.serv, req.query.servOpti, function (err, result) {
          res.end('{\"err\":false,\"errMsg\":\"\",\"rows\":' + JSON.stringify(result) + '}');
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });
};
