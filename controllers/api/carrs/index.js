'use strict';

var userModel = require('../../../models/user.js');
var carrModel = require('../../../models/carr.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        carrModel.getCarrCount(req.query.serv, req.query.hot, req.query.CarrName, function(err, resultCount) {
          if (!err) {
            carrModel.getCarrs(req.query.rowCount, req.query.pageIndex, req.query.serv, req.query.hot,
              req.query.CarrName, function (err, result) {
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
  router.get('/:carr/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        if (req.query.carrServ && req.query.carrServ != '0') {
          carrModel.getCarrServs(req.params.carr, function(err, result) {
            if (result.length) {
              res.end('{\"err\":false,\"errMsg\":\"\",\"rows\":' + JSON.stringify(result) + '}');
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"承运商不存在。\"}');
            }
          });
        }
        else {
          carrModel.getCarr(req.params.carr, function(err, result) {
            if (result.length) {
              res.end('{\"err\":false,\"errMsg\":\"\",\"carr\":' + JSON.stringify(result[0]) + '}');
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"承运商不存在。\"}');
            }
          });
        }
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });
};
