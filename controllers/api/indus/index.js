'use strict';

var userModel = require('../../../models/wmbbusers.js');
var induModel = require('../../../models/indu.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    if (req.query.token) {
      userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
        if (result) {
          induModel.getInduCount(function(err, resultCount) {
            if (!err) {
              induModel.getIndus(req.query.rowCount, req.query.pageIndex, function(err, result) {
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
    }
    else {
      induModel.getInduCount(function(err, resultCount) {
        if (!err) {
          induModel.getIndus(req.query.rowCount, req.query.pageIndex, function(err, result) {
            res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
              ',\"rowCount\":' + result.length + ',\"rows\":' + JSON.stringify(result) + '}');
          });
        }
        else {
          res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
        }
      });
    }
  });

  //详情
  router.get('/:indu/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        induModel.getIndu(req.params.indu, function(err, result) {
          if (result.length) {
            res.end('{\"err\":false,\"errMsg\":\"\",\"indu\":' + JSON.stringify(result[0]) + '}');
          }
          else {
            res.end('{\"err\":true,\"errMsg\":\"行业不存在。\"}');
          }
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

};