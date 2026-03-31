'use strict';

var userModel = require('../../../models/user.js');
var cabFeeModel = require('../../../models/cabFee.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        cabFeeModel.getCabFee(req.query.servCons, req.query.serv, req.query.depaPort, req.query.curr, function(err, result) {
          if (!err) {
            if(result.length > 0) {
              res.end('{\"err\":false,\"errMsg\":\"\",\"cabFee\":' + JSON.stringify(result[0]) + '}');
            }
            else {
              res.end('{\"err\":false,\"errMsg\":\"\",\"cabFee\":{}}');
            }
          }
          else {
            res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
          }
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });
};