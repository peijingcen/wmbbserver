'use strict';

var userModel = require('../../../models/user.js');
var dispModel = require('../../../models/disp.js');
var vipModel = require('../../../models/vip.js');

module.exports = function (router) {
  //列表
  router.get('/', function (req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function (result, msg) {
      if (result) {
        if (req.query.isAdva) {
          dispModel.viewCont(msg.user, msg.comp, function (err, resView) {
            if (resView.length > 0) {
              dispModel.getDispAdvaCount(1, req.query.isPlat, req.query.isVIP, req.query.serv, req.query.depaPort, req.query.destPort,
                req.query.carr, req.query.advaType, req.query.booking, req.query.freight, req.query.qing,
                req.query.shipSpace, function (err, resultAll) {
                  if (!err) {
                    dispModel.getDispAdvaCount(resView[0].viewCont, req.query.isPlat, req.query.isVIP, req.query.serv, req.query.depaPort, req.query.destPort,
                      req.query.carr, req.query.advaType, req.query.booking, req.query.freight, req.query.qing,
                      req.query.shipSpace, function (err, resultCount) {
                        if (!err) {
                          dispModel.getDispAdvas(req.query.rowCount, req.query.pageIndex, 1, req.query.isPlat, req.query.isVIP, req.query.serv,         //resView[0].viewCont   关闭权限这段加上
                            req.query.depaPort, req.query.destPort, req.query.carr, req.query.advaType, req.query.booking,
                            req.query.freight, req.query.qing, req.query.shipSpace, function (err, result) {
                              res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
                                ',\"resultAll\":' + resultAll[0].totalRows  + ',\"rowCount\":' + result.length +
                                ',\"rows\":' + JSON.stringify(result) + '}');
                            });
                        }
                        else {
                          res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                        }
                      });
                  }
                  else {
                    res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
                  }
                });
            }
            else {
              res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
            }
          });
        }
        if (req.query.isCont) {
          dispModel.viewCont(msg.user, msg.comp, function (err, resView) {
            if (resView.length > 0 && resView.VIPType < 3) {
              dispModel.getDispContCount(1, req.query.isPlat, req.query.isVIP, req.query.serv, req.query.servOpti, req.query.port, function (err, resultAll) {
                if (!err) {
                  dispModel.getDispContCount(resView[0].viewCont, req.query.isPlat, req.query.isVIP, req.query.serv, req.query.servOpti, req.query.port, function (err, resultCount) {
                    if (!err) {
                      dispModel.getDispConts(req.query.rowCount, req.query.pageIndex, 1, req.query.isPlat, req.query.isVIP, req.query.serv,  //resView[0].viewCont  关闭权限这段加上
                        req.query.servOpti, req.query.port, function (err, result) {
                          res.end('{\"err\":false,\"errMsg\":\"\",\"totalRows\":' + resultCount[0].totalRows +
                            ',\"resultAll\":' + resultAll[0].totalRows + ',\"rowCount\":' + result.length +
                            ',\"rows\":' + JSON.stringify(result) + '}');
                        });
                    }
                    else {
                      res.end('{"err":true,"errMsg":"操作异常。"}');
                    }
                  });
                }
                else {
                  res.end('{"err":true,"errMsg":"操作异常。"}');
                }
              });
            }
            else {
              res.end('{"err":true,"errMsg":"您的权限不够。"}');
            }
          });
        }
        if (req.query.isVip) {
          vipModel.checkVip(req.query.userName, function (err, resVip) {
            if (resVip.length > 0 && resVip[0].totalRows > 0) {
              dispModel.getDispVipCount(req.query.userAcco, req.query.compAlia, req.query.name, req.query.indu, req.query.port, req.query.certNo,
                function (err, resultCount) {
                  if (!err) {
                    dispModel.getDispVips(req.query.rowCount, req.query.pageIndex, req.query.userAcco, req.query.compAlia, req.query.name,
                      req.query.indu, req.query.port, req.query.certNo, function (err, result) {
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
              res.end('{\"err\":true,\"errMsg\":\"用户/公司未开通会员或会员已过期，无法查看。\"}');
            }
          });
        }
        if (req.query.isBlack) {
          vipModel.checkVip(req.query.userName, function (err, resVip) {
            if (resVip.length > 0 && resVip[0].totalRows > 0) {
              dispModel.getBlackCount(req.query.guar, req.query.userAcco, req.query.compAlia, req.query.mobi,
                req.query.listType, function (err, resultCount) {
                  if (!err) {
                    dispModel.getBlacks(req.query.rowCount, req.query.pageIndex, req.query.guar, req.query.userAcco,
                      req.query.compAlia, req.query.mobi, req.query.listType, function (err, result) {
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
              res.end('{\"err\":true,\"errMsg\":\"用户/公司未开通会员或会员已过期，无法查看。\"}');
            }
          });
        }
        if (req.query.isCheck){
          dispModel.viewCont(msg.user, msg.comp, function (err, resView) {
            if (resView[0].viewCont > 0) {
              res.end('{\"err\":false,\"errMsg\":\"\"}');
            }else {
              res.end('{\"err\":true,\"errMsg\":\"\"}');
            }
          });
        }
      }
      else {
        res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
      }
    });
  });

  //详情
  router.get('/:disp/', function (req, res) {
    userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function (result, msg) {
      if (result) {
        dispModel.viewCont(msg.user, msg.comp, function (err, resView) {
          if (resView.length > 0) {
            if (req.query.isAdva) {
              dispModel.getDispAdva(1, req.params.disp, function (err, result) {    //resView[0].viewCont
                if (result.length) {
                  dispModel.getDispAdvaScor(resView[0].viewCont, req.params.disp, function (err, resScor) {
                    result[0].scors = resScor;
                    res.end('{\"err\":false,\"errMsg\":\"\",\"adva\":' + JSON.stringify(result[0]) + '}');
                  });
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"运价优势不存在。\"}');
                }
              });
            }
            if (req.query.isCont) {
              dispModel.getDispCont(1, req.params.disp, function (err, result) {   //resView[0].viewCont
                if (result.length) {
                  dispModel.getDispContScor(resView[0].viewCont, req.params.disp, function (err, resScor) {
                    result[0].scors = resScor;
                    res.end('{\"err\":false,\"errMsg\":\"\",\"cont\":' + JSON.stringify(result[0]) + '}');
                  });
                }
                else {
                  res.end('{\"err\":true,\"errMsg\":\"服务优势不存在。\"}');
                }
              });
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