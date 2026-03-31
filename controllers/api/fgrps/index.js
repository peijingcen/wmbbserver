'use strict';

var userModel = require('../../../models/user.js');
var fgrpModel = require('../../../models/fgrp.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    var a;
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        fgrpModel.getFgrps(req.query.userName, function(err, result) {
          if (!err) {
            res.end('{\"err\":false,\"errMsg\":\"\",\"rows\":' + JSON.stringify(result) + '}');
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

  //新建
  router.post('/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        fgrpModel.existsFgrp(req.body.fgrpName, req.body.userName, function(err, result) {
          if (result.length) {
            res.end('{\"err\":true,\"errMsg\":\"好友分组名已存在。\"}');
          }
          else {
            fgrpModel.newFgrp(req.body.fgrpName, req.body.userName, function(err, result) {
              if (!err) {
                res.end('{\"err\":false,\"errMsg\":\"\",\"fgrp\":' + result.insertId + '}');
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            });
          }
        });
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //修改
  router.put('/:fgrp/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
      if (result) {
        if (req.body.del) {
          fgrpModel.delCheck(req.params.fgrp, function(err, result) {
            if (result.length > 0) {
              res.end('{\"err\":true,\"errMsg\":\"该分组内还有好友，不允许删除。\"}');
            }
            else {
              fgrpModel.delFgrp(req.params.fgrp, req.body.userName, function(err, result) {
                if (result.affectedRows) {
                  res.end('{\"err\":false,\"errMsg\":\"\"}');
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                }
              });
            }
          });
        }
        else {
          fgrpModel.existsFgrp(req.body.fgrpName, req.body.userName, function(err, result) {
            if (result.length) {
              res.end('{\"err\":true,\"errMsg\":\"已存在同名的分组。\"}');
            }
            else {
              fgrpModel.editFgrp(req.params.fgrp, req.body.fgrpName, req.body.userName, function(err, result) {
                if (result.affectedRows) {
                  res.end('{\"err\":false,\"errMsg\":\"\",\"fgrp\":' + req.params.fgrp + '}');
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                }
              });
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
