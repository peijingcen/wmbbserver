'use strict';

var userModel = require('../../../models/user.js');
var servOptiModel = require('../../../models/servOpti.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        servOptiModel.getServOptiCount(req.query.serv, function(err, resultCount) {
          if (!err) {
            servOptiModel.getServOptis(req.query.rowCount, req.query.pageIndex, req.query.serv, function (err, result) {
              res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
                ',\"rowCount\":' + result.length + ',\"rows\":' + JSON.stringify(result) + '}');
            });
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

  //详情
  router.get('/:servOpti/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        servOptiModel.getServOpti(req.params.servOpti, function(err, result) {
          if (result.length) {
            res.end('{\"err\":false,\"errMsg\":\"\",\"servOpti\":' + JSON.stringify(result[0]) + '}');
          }
          else {
            res.end('{\"err\":true,\"errMsg\":\"具体服务不存在。\"}');
          }
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });
};
