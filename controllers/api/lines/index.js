'use strict';

var userModel = require('../../../models/user.js');
var lineModel = require('../../../models/line.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        lineModel.getLineCount(req.query.lineType, function(err, resultCount) {
          if (!err) {
            lineModel.getLines(req.query.rowCount, req.query.pageIndex, req.query.lineType, function(err, result) {
              res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
                ',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
            });
          }
          else {
            res.end('{"err":true,"errMsg":"操作异常。"}');
          }
        });
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });

  //详情
  router.get('/:line/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        lineModel.getLine(req.params.line, function(err, result) {
          if (result.length) {
            res.end('{\"err\":false,\"errMsg\":\"\",\"line\":' + JSON.stringify(result[0]) + '}');
          }
          else {
            res.end('{\"err\":true,\"errMsg\":\"航线不存在。\"}');
          }
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"token失效。\"}');
      }
    });
  });
};