'use strict';

var userModel = require('../../../models/user.js');
var advaModel = require('../../../models/adva.js');

module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, msg) {
      if (result) {
        advaModel.getAdvaCount(msg.user, msg.comp, req.query.serv, req.query.carr, req.query.depaPort, req.query.destPort,
          req.query.creator, req.query.user, req.query.enab, req.query.advaType, req.query.booking, req.query.freight,
          req.query.qing, req.query.shipSpace, function(err, resultCount) {
            if (!err) {
              advaModel.getAdvas(req.query.rowCount, req.query.pageIndex, msg.user, msg.comp, req.query.serv, req.query.carr,
                req.query.depaPort, req.query.destPort, req.query.creator, req.query.user, req.query.enab, req.query.advaType,
                req.query.booking, req.query.freight, req.query.qing, req.query.shipSpace, function (err, result) {
                  advaModel.getVipAdva(msg.user, msg.comp, function(err, resVipCnt){
                    advaModel.chkUserVipAdva(msg.user, function (err, resAllCnt) {
                      var cnt = resAllCnt[0].isVip == 1 ? resAllCnt[0].advaCount : 0;
                      res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
                        ',\"rowCount\":' + result.length + ',\"allVipCount\":' + cnt + ',\"vipCount\":' + resVipCnt[0].vipCount + ',' +
                        '\"platCount\":' + resVipCnt[0].platCount + ',\"pushCount\":' + resVipCnt[0].pushCount + ',' +
                        '\"rows\":' + JSON.stringify(result) + '}');
                    });

                  });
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
  router.get('/:adva/', function(req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
      if (result) {
        advaModel.getAdva(req.params.adva, function(err, result) {
          if (result.length) {
            res.end('{\"err\":false,\"errMsg\":\"\",\"adva\":' + JSON.stringify(result[0]) + '}');
          }
          else {
            res.end('{\"err\":true,\"errMsg\":\"优势不存在。\"}');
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
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
      if (result) {
        var a = [];
        if (req.body.isDepa) {
          a = JSON.parse(req.body.depaPort);
          a.forEach(function(row){
            advaModel.existsAdva(req.body.serv, req.body.carr, row, req.body.destPort, req.body.user,
              function(err, result) {
                if (result.length <= 0) {
                  advaModel.newAdva(msg.user, msg.comp, req.body.serv, req.body.carr, row, req.body.destPort, req.body.user,
                    req.body.labe, req.body.inLabe, req.body.booking, req.body.freight, req.body.qing, req.body.shipSpace,
                    function(err, result) {
                      if (result) {
                        res.end('{\"err\":false,\"errMsg\":\"\",\"adva\":' + result.insertId + '}');
                      }
                      else {
                        res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                      }
                    });
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"优势已存在。\"}');
                }
              });
          });
        }
        if (req.body.isDest) {
          a = JSON.parse(req.body.destPort);
          a.forEach(function(row){
            advaModel.existsAdva(req.body.serv, req.body.carr, req.body.depaPort, row, req.body.user,
              function(err, result) {
                if (result.length <= 0) {
                  advaModel.newAdva(msg.user, msg.comp, req.body.serv, req.body.carr, req.body.depaPort, row, req.body.user,
                    req.body.labe, req.body.inLabe, req.body.booking, req.body.freight, req.body.qing, req.body.shipSpace,
                    function(err, result) {
                      if (result) {
                        res.end('{\"err\":false,\"errMsg\":\"\",\"adva\":' + result.insertId + '}');
                      }
                      else {
                        res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                      }
                    });
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"优势已存在。\"}');
                }
              });
          });
        }
        if (req.body.isSpec) {
          advaModel.existsAdvaSpec(req.body.serv, req.body.depaPort, req.body.user, function(err, result) {
            if (result.length <= 0) {
              advaModel.newAdvaSpec(msg.user, msg.comp, req.body.serv, req.body.depaPort, req.body.user, req.body.labe,
                req.body.inLabe, function(err, result) {
                  if (result) {
                    res.end('{\"err\":false,\"errMsg\":\"\",\"adva\":' + result.insertId + '}');
                  }
                  else {
                    res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                  }
                });
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"优势已存在。\"}');
            }
          });
        }
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //修改
  router.put('/:adva/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
      if (result) {
        if (req.body.addToVip) {
          advaModel.chkUserVipAdva(msg.user, function(err, resVip) {
            if (resVip[0].isVip == 1) {
              advaModel.getVipAdva(msg.user, msg.comp, function(err, resVipCnt) {
                if (resVipCnt[0].vipCount < resVip[0].advaCount) {
                  advaModel.newVipAdva(req.params.adva, msg.user, msg.comp, function (err, result) {
                    if (result.affectedRows) {
                      res.end('{\"err\":false,\"errMsg\":\"\",\"adva\":' + req.params.adva + '}');
                    }
                    else {
                      res.end('{\"err\":true,\"errMsg\":\"该优势未启用或已是会员展示优势。\"}');
                    }
                  })
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"会员展示数量已到上限。\"}');
                }
              })
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"您未开通会员或会员已过期。\"}');
            }
          });
        }
        else {
          advaModel.editAdva(msg.user, msg.comp, req.params.adva, req.body.enab, req.body.labe, req.body.inLabe,
            req.body.booking, req.body.freight, req.body.qing, req.body.shipSpace, function(err, result) {
              if (result.affectedRows) {
                res.end('{\"err\":false,\"errMsg\":\"\",\"adva\":' + req.params.adva + '}');
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
              }
            });
        }
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //批量修改
  router.put('/', function (req, res) {
    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
      if (result) {
        if (req.body.chgStat) {
          advaModel.editAdvaStats(msg.user, msg.comp, req.body.advas, req.body.enab, function(err, result) {
            if (result.affectedRows) {
              res.end('{\"err\":false,\"errMsg\":\"\",\"adva\":' + row + '}');
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
            }
          });
        }
        else {
          advaModel.editAdvas(msg.user, msg.comp, req.body.advas, req.body.labe, req.body.inLabe, req.body.booking,
            req.body.freight, req.body.qing, req.body.shipSpace, function(err, result) {
              if (result.affectedRows) {
                res.end('{\"err\":false,\"errMsg\":\"\",\"adva\":' + row + '}');
              }
              else {
                res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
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
