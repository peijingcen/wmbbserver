'use strict';

var userModel = require('../../../models/user.js');
var cabProvModel = require('../../../models/cabProv.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        cabProvModel.getCabProvCount(req.query.servCons, req.query.serv, req.query.depaPort, function(err, resultCount) {
          if (!err) {
            cabProvModel.getCabProvs(req.query.rowCount, req.query.pageIndex, req.query.servCons, req.query.serv,
              req.query.depaPort, function (err, result) {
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
};
