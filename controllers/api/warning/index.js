'use strict';

var userModel = require('../../../models/user.js');
var warningModel = require('../../../models/warning.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result,msg) {
      if (result) {
        warningModel.getwarningCount(function(err, resultCount) {
          if (!err) {
            warningModel.getwarnings(req.query.rowCount, req.query.pageIndex, function(err, result) {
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
  router.get('/:warning/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result,msg) {
      if (result) {
        warningModel.getwarning(req.params.warning, function(err, result) {
          if (result.length) {
            res.end('{\"err\":false,\"errMsg\":\"\",\"warning\":' + JSON.stringify(result[0]) + '}');
          }
          else {
            res.end('{\"err\":true,\"errMsg\":\"预警信息不存在。\"}');
          }
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"token失效。\"}');
      }
    });
  });


};