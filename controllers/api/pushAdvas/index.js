'use strict';

var userModel = require('../../../models/user.js');
var pushAdvaModel = require('../../../models/pushAdva.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        if(req.query.isSpec) {
          pushAdvaModel.getpushAdvaSpecs(req.query.depaPort, req.query.destPort, req.query.serv, function (err, result) {
            res.end('{\"err\":false,\"errMsg\":\"\",\"rows\":' + JSON.stringify(result) + '}');
          });
        }
        else {
          pushAdvaModel.getpushAdvas(req.query.carr, req.query.depaPort, req.query.destPort, req.query.serv,
            function (err, result) {
              res.end('{\"err\":false,\"errMsg\":\"\",\"rows\":' + JSON.stringify(result) + '}');
            });
        }
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });
};
