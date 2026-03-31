'use strict';

var userModel = require('../../../models/wmbbusers.js');
var cabDepoModel = require('../../../models/cabDepo.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        cabDepoModel.overdue(req.query.userName, req.query.user); //处理超期
        if (req.query.resi){
          //cabDepoModel.overdue(req.query.userName, req.query.user);
          cabDepoModel.getcabResidual(req.query.userName, req.query.user, function(err, result) {
            if (!err) {
              res.end('{"err":false,"errMsg":"","ISadmi":'+result[0].ISadmi+',"residual":' + result[0].residual +',"resiUsd":' + result[0].resiUsd +'}');
            }
            else {
              res.end('{"err":true,"errMsg":"操作异常。"}');
            }
          });
        }
        else {
          //cabDepoModel.overdue(req.query.userName, req.query.user);
          cabDepoModel.getcabDepoCount(req.query.TimeFrom, req.query.TimeTo, req.query.userName, req.query.user, req.query.cabType, req.query.curr, function(err, resultCount) {
            if (!err) {
              cabDepoModel.getcabDepos(0, req.query.pageIndex, req.query.TimeFrom, req.query.TimeTo, req.query.userName, req.query.user, req.query.cabType, req.query.curr, function (err, result) {
                res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
                  ',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
              });
            }
            else {
              res.end('{"err":true,"errMsg":"操作异常。"}');
            }
          });
        }
      }
      else {
        res.end('{"err":true,"errMsg":"登录失效。"}');
      }
    });
  });
};

